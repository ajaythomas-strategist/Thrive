-- ============================================================================
-- THRIVE by KVJ Analytics — Milestone 1 Migration 001
-- Schemas, Core Auth/RBAC Tables, Triggers & Security Functions
-- Independent Central Database (NO UCT dependency; NO business tables in public)
-- ============================================================================

-- 1. Independent Application Schemas (Safe for shared Central DB; does not alter existing app grants)
CREATE SCHEMA IF NOT EXISTS shared;
CREATE SCHEMA IF NOT EXISTS thrive;
CREATE SCHEMA IF NOT EXISTS task_management;

GRANT USAGE ON SCHEMA shared TO authenticated;
GRANT USAGE ON SCHEMA thrive TO authenticated;

-- 2. Updated-at Trigger Helper
CREATE OR REPLACE FUNCTION thrive.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 3. Minimal Shared Identity Registry (Cross-App UUID Reference)
CREATE TABLE IF NOT EXISTS shared.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  is_globally_disabled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

DROP TRIGGER IF EXISTS trg_shared_profiles_updated_at ON shared.profiles;
CREATE TRIGGER trg_shared_profiles_updated_at
  BEFORE UPDATE ON shared.profiles
  FOR EACH ROW EXECUTE FUNCTION thrive.set_updated_at();

-- 4. THRIVE Roles, Permissions & Mappings
CREATE TABLE IF NOT EXISTS thrive.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE CHECK (code IN (
    'super_admin',
    'ceo_management',
    'marketing',
    'sales',
    'training_bd',
    'project_bd'
  )),
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS thrive.permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  module TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN (
    'view', 'create', 'edit', 'delete', 'assign',
    'export', 'import', 'approve', 'manage', 'configure'
  )),
  description TEXT
);

CREATE TABLE IF NOT EXISTS thrive.role_permissions (
  role_id UUID NOT NULL REFERENCES thrive.roles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES thrive.permissions(id) ON DELETE CASCADE,
  default_scope TEXT NOT NULL DEFAULT 'own' CHECK (default_scope IN (
    'all', 'division', 'team', 'own', 'public'
  )),
  PRIMARY KEY (role_id, permission_id)
);

-- 5. THRIVE Users (Invitation-Only Membership)
CREATE TABLE IF NOT EXISTS thrive.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'invited' CHECK (status IN (
    'invited', 'active', 'suspended', 'deactivated'
  )),
  division TEXT NOT NULL DEFAULT 'General' CHECK (division IN (
    'Admin', 'Management', 'Marketing', 'Sales', 'Training BD', 'Project BD', 'General'
  )),
  team_id UUID,
  visibility_override TEXT CHECK (visibility_override IN ('own', 'division', 'team', 'all')),
  invited_by UUID REFERENCES thrive.users(id),
  activated_at TIMESTAMPTZ,
  deactivated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_thrive_users_status_division
  ON thrive.users (status, division);

DROP TRIGGER IF EXISTS trg_thrive_users_updated_at ON thrive.users;
CREATE TRIGGER trg_thrive_users_updated_at
  BEFORE UPDATE ON thrive.users
  FOR EACH ROW EXECUTE FUNCTION thrive.set_updated_at();

CREATE TABLE IF NOT EXISTS thrive.user_roles (
  user_id UUID NOT NULL REFERENCES thrive.users(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES thrive.roles(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES thrive.users(id),
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, role_id)
);

-- 6. Immutable Audit Logs
CREATE TABLE IF NOT EXISTS thrive.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL,
  module TEXT NOT NULL,
  target_type TEXT,
  target_id TEXT,
  status TEXT NOT NULL DEFAULT 'allowed' CHECK (status IN ('allowed', 'denied', 'error')),
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_thrive_audit_logs_actor_created
  ON thrive.audit_logs (actor_user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_thrive_audit_logs_status_created
  ON thrive.audit_logs (status, created_at DESC);

-- 7. Security Helper Functions (Active-User & Role Enforcement)
CREATE OR REPLACE FUNCTION thrive.is_active_user(uid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = thrive, shared, auth, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM thrive.users u
    LEFT JOIN shared.profiles p ON p.id = u.id
    WHERE u.id = uid
      AND u.status = 'active'
      AND COALESCE(p.is_globally_disabled, FALSE) = FALSE
  );
$$;

CREATE OR REPLACE FUNCTION thrive.has_role(uid UUID, role_code TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = thrive, auth, pg_temp
AS $$
  SELECT thrive.is_active_user(uid) AND EXISTS (
    SELECT 1
    FROM thrive.user_roles ur
    JOIN thrive.roles r ON r.id = ur.role_id
    WHERE ur.user_id = uid
      AND r.code = role_code
  );
$$;

CREATE OR REPLACE FUNCTION thrive.user_division(uid UUID)
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = thrive, auth, pg_temp
AS $$
  SELECT u.division
  FROM thrive.users u
  WHERE u.id = uid
    AND thrive.is_active_user(uid);
$$;

-- 8. Trusted Server-Side Audit Recorder
CREATE OR REPLACE FUNCTION thrive.record_audit_event(
  p_actor_user_id UUID,
  p_action TEXT,
  p_module TEXT,
  p_target_type TEXT DEFAULT NULL,
  p_target_id TEXT DEFAULT NULL,
  p_status TEXT DEFAULT 'allowed',
  p_metadata JSONB DEFAULT '{}'::jsonb,
  p_ip_hash TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = thrive, pg_temp
AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO thrive.audit_logs (
    actor_user_id, action, module, target_type, target_id, status, metadata_json, ip_hash
  ) VALUES (
    p_actor_user_id, p_action, p_module, p_target_type, p_target_id, p_status, COALESCE(p_metadata, '{}'::jsonb), p_ip_hash
  )
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

-- 9. One-Time Secure Super Admin Bootstrap (No Hardcoded Email)
CREATE OR REPLACE FUNCTION thrive.bootstrap_super_admin(
  p_user_id UUID,
  p_expected_email TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = thrive, shared, auth, pg_temp
AS $$
DECLARE
  v_admin_exists BOOLEAN;
  v_auth_email TEXT;
  v_role_id UUID;
BEGIN
  IF p_expected_email IS NULL OR LENGTH(TRIM(p_expected_email)) = 0 THEN
    RAISE EXCEPTION 'Bootstrap email is not configured';
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM thrive.user_roles ur
    JOIN thrive.roles r ON r.id = ur.role_id
    WHERE r.code = 'super_admin'
  ) INTO v_admin_exists;

  IF v_admin_exists THEN
    RETURN FALSE;
  END IF;

  SELECT email INTO v_auth_email FROM auth.users WHERE id = p_user_id;
  IF v_auth_email IS NULL OR LOWER(v_auth_email) <> LOWER(TRIM(p_expected_email)) THEN
    RAISE EXCEPTION 'Verified user email does not match configured bootstrap email';
  END IF;

  INSERT INTO shared.profiles (id, display_name)
  VALUES (p_user_id, 'Super Admin')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO thrive.users (id, email, full_name, status, division, activated_at)
  VALUES (p_user_id, LOWER(v_auth_email), 'Super Admin', 'active', 'Admin', NOW())
  ON CONFLICT (id) DO UPDATE
    SET status = 'active', division = 'Admin', activated_at = NOW();

  SELECT id INTO v_role_id FROM thrive.roles WHERE code = 'super_admin';
  INSERT INTO thrive.user_roles (user_id, role_id, assigned_by)
  VALUES (p_user_id, v_role_id, p_user_id)
  ON CONFLICT DO NOTHING;

  PERFORM thrive.record_audit_event(
    p_user_id, 'bootstrap_super_admin', 'auth', 'user', p_user_id::TEXT, 'allowed',
    jsonb_build_object('email', LOWER(v_auth_email))
  );

  RETURN TRUE;
END;
$$;

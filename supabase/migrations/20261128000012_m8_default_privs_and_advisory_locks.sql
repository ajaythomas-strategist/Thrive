-- ============================================================================
-- THRIVE — M8 Forward Migration 012: Default Privileges, Concurrency Locks & Function Scoping
-- ============================================================================

-- 1. Safe Default Privileges for future objects in thrive schema
ALTER DEFAULT PRIVILEGES IN SCHEMA thrive REVOKE ALL ON FUNCTIONS FROM PUBLIC;
ALTER DEFAULT PRIVILEGES IN SCHEMA thrive REVOKE ALL ON TABLES FROM PUBLIC;

-- 2. Scope helper SECURITY DEFINER functions away from PUBLIC/anon
REVOKE ALL ON FUNCTION thrive.is_active_user(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION thrive.has_role(UUID, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION thrive.user_division(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION thrive.is_active_user(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION thrive.has_role(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION thrive.user_division(UUID) TO authenticated;

-- 3. Serialize concurrent Super Admin role/status changes with advisory transaction lock
CREATE OR REPLACE FUNCTION thrive.prevent_last_super_admin_removal()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = thrive, pg_temp
AS $$
DECLARE
  v_is_super_admin BOOLEAN;
  v_remaining INTEGER;
BEGIN
  PERFORM pg_advisory_xact_lock(hashtext('thrive_super_admin_lock'));

  SELECT (code = 'super_admin') INTO v_is_super_admin
  FROM thrive.roles WHERE id = OLD.role_id;

  IF v_is_super_admin THEN
    SELECT COUNT(*) INTO v_remaining
    FROM thrive.user_roles ur
    JOIN thrive.roles r ON r.id = ur.role_id
    JOIN thrive.users u ON u.id = ur.user_id
    WHERE r.code = 'super_admin'
      AND u.status = 'active'
      AND ur.user_id <> OLD.user_id;

    IF v_remaining = 0 THEN
      RAISE EXCEPTION 'Cannot remove or demote the last active Super Admin';
    END IF;
  END IF;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION thrive.prevent_last_active_super_admin_deactivation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = thrive, pg_temp
AS $$
DECLARE
  v_is_super_admin BOOLEAN;
  v_remaining INTEGER;
BEGIN
  IF OLD.status = 'active' AND NEW.status <> 'active' THEN
    PERFORM pg_advisory_xact_lock(hashtext('thrive_super_admin_lock'));

    SELECT EXISTS (
      SELECT 1
      FROM thrive.user_roles ur
      JOIN thrive.roles r ON r.id = ur.role_id
      WHERE ur.user_id = OLD.id AND r.code = 'super_admin'
    ) INTO v_is_super_admin;

    IF v_is_super_admin THEN
      SELECT COUNT(*) INTO v_remaining
      FROM thrive.user_roles ur
      JOIN thrive.roles r ON r.id = ur.role_id
      JOIN thrive.users u ON u.id = ur.user_id
      WHERE r.code = 'super_admin'
        AND u.status = 'active'
        AND u.id <> OLD.id;

      IF v_remaining = 0 THEN
        RAISE EXCEPTION 'Cannot deactivate or suspend the last active Super Admin';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

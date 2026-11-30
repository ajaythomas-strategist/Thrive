-- ============================================================================
-- THRIVE by KVJ Analytics — Milestone 1 Migration 002
-- Row Level Security (RLS) Policies & Audit Immutability
-- ============================================================================

ALTER TABLE shared.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.audit_logs ENABLE ROW LEVEL SECURITY;

-- Prevent mutation/deletion of audit logs by regular roles
REVOKE UPDATE, DELETE ON thrive.audit_logs FROM authenticated, anon;

-- 1. shared.profiles: Own read or active Super Admin
DROP POLICY IF EXISTS pol_shared_profiles_select ON shared.profiles;
CREATE POLICY pol_shared_profiles_select
  ON shared.profiles FOR SELECT TO authenticated
  USING (
    (id = auth.uid() AND thrive.is_active_user(auth.uid()))
    OR thrive.has_role(auth.uid(), 'super_admin')
  );

-- 2. thrive.roles / permissions / role_permissions: Active users can read
DROP POLICY IF EXISTS pol_thrive_roles_select ON thrive.roles;
CREATE POLICY pol_thrive_roles_select
  ON thrive.roles FOR SELECT TO authenticated
  USING (thrive.is_active_user(auth.uid()));

DROP POLICY IF EXISTS pol_thrive_permissions_select ON thrive.permissions;
CREATE POLICY pol_thrive_permissions_select
  ON thrive.permissions FOR SELECT TO authenticated
  USING (thrive.is_active_user(auth.uid()));

DROP POLICY IF EXISTS pol_thrive_role_permissions_select ON thrive.role_permissions;
CREATE POLICY pol_thrive_role_permissions_select
  ON thrive.role_permissions FOR SELECT TO authenticated
  USING (thrive.is_active_user(auth.uid()));

-- 3. thrive.users: Own active profile, or Super Admin / CEO read
DROP POLICY IF EXISTS pol_thrive_users_select ON thrive.users;
CREATE POLICY pol_thrive_users_select
  ON thrive.users FOR SELECT TO authenticated
  USING (
    (id = auth.uid() AND thrive.is_active_user(auth.uid()))
    OR thrive.has_role(auth.uid(), 'super_admin')
    OR thrive.has_role(auth.uid(), 'ceo_management')
  );

-- Only active Super Admin can insert/update thrive.users (prevents self-escalation)
DROP POLICY IF EXISTS pol_thrive_users_insert_admin ON thrive.users;
CREATE POLICY pol_thrive_users_insert_admin
  ON thrive.users FOR INSERT TO authenticated
  WITH CHECK (thrive.has_role(auth.uid(), 'super_admin'));

DROP POLICY IF EXISTS pol_thrive_users_update_admin ON thrive.users;
CREATE POLICY pol_thrive_users_update_admin
  ON thrive.users FOR UPDATE TO authenticated
  USING (thrive.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (thrive.has_role(auth.uid(), 'super_admin'));

-- 4. thrive.user_roles: Own active read or Super Admin manage
DROP POLICY IF EXISTS pol_thrive_user_roles_select ON thrive.user_roles;
CREATE POLICY pol_thrive_user_roles_select
  ON thrive.user_roles FOR SELECT TO authenticated
  USING (
    (user_id = auth.uid() AND thrive.is_active_user(auth.uid()))
    OR thrive.has_role(auth.uid(), 'super_admin')
  );

DROP POLICY IF EXISTS pol_thrive_user_roles_manage_admin ON thrive.user_roles;
CREATE POLICY pol_thrive_user_roles_manage_admin
  ON thrive.user_roles FOR ALL TO authenticated
  USING (thrive.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (thrive.has_role(auth.uid(), 'super_admin'));

-- 5. thrive.audit_logs: Read-only for active Super Admin and CEO/Management
-- Inserts occur via trusted server-side service_role or thrive.record_audit_event()
DROP POLICY IF EXISTS pol_thrive_audit_logs_select ON thrive.audit_logs;
CREATE POLICY pol_thrive_audit_logs_select
  ON thrive.audit_logs FOR SELECT TO authenticated
  USING (
    thrive.has_role(auth.uid(), 'super_admin')
    OR thrive.has_role(auth.uid(), 'ceo_management')
  );

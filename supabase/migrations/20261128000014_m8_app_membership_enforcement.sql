-- ============================================================================
-- KVJ Analytics Centralized DB — Migration 014: App-Membership Enforcement
-- Ensures shared.app_memberships independently gates THRIVE access without
-- affecting Deplo access in `public`.
-- ============================================================================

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
    LEFT JOIN shared.app_memberships m
      ON m.user_id = u.id AND m.app_code = 'thrive'
    WHERE u.id = uid
      AND u.status = 'active'
      AND COALESCE(p.is_globally_disabled, FALSE) = FALSE
      AND COALESCE(m.is_enabled, TRUE) = TRUE
  );
$$;

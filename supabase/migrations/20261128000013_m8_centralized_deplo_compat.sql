-- ============================================================================
-- KVJ Analytics Centralized DB — Migration 013: THRIVE + Deplo Isolation
-- Preserves existing Deplo/DayFlow tables in `public` without modification.
-- ============================================================================

-- 1. Reserve canonical `deplo` schema without altering existing `public` objects
CREATE SCHEMA IF NOT EXISTS deplo;

-- 2. Strict schema-level isolation (no PUBLIC or anon schema usage)
REVOKE ALL ON SCHEMA thrive FROM PUBLIC, anon;
REVOKE ALL ON SCHEMA deplo FROM PUBLIC, anon;

-- 3. Minimal justified `shared.app_memberships` for independent per-app activation
CREATE TABLE IF NOT EXISTS shared.app_memberships (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  app_code TEXT NOT NULL CHECK (app_code IN ('thrive', 'deplo')),
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, app_code)
);

ALTER TABLE shared.app_memberships ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pol_shared_app_memberships_select ON shared.app_memberships;
CREATE POLICY pol_shared_app_memberships_select
  ON shared.app_memberships FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

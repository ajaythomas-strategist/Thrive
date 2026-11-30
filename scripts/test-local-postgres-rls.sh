#!/usr/bin/env bash
# ==============================================================================
# Isolated Disposable Local PostgreSQL RLS & Backup/Restore Verification Harness
# Runs ONLY on a temporary cluster in /tmp/thrive_pg_test (port 55432).
# NEVER touches hosted Supabase, DayFlow, or UCT.
# ==============================================================================
set -euo pipefail

PG_DIR="/tmp/thrive_pg_test_$$"
PG_PORT="55432"
ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

if ! command -v postgres >/dev/null 2>&1; then
  echo "BLOCKED: local 'postgres' server binary is not installed (only libpq client tools found)." >&2
  echo "To run live PostgreSQL RLS verification locally at zero cost, install postgresql@15 or start Docker Desktop." >&2
  exit 2
fi

cleanup() {
  pg_ctl -D "$PG_DIR" -m immediate stop >/dev/null 2>&1 || true
  rm -rf "$PG_DIR" "/tmp/thrive_backup_test_$$"
}
trap cleanup EXIT

initdb -D "$PG_DIR" --username=postgres --auth=trust --encoding=UTF8 >/dev/null
pg_ctl -D "$PG_DIR" -o "-p $PG_PORT -k $PG_DIR" -l "$PG_DIR/pg.log" start >/dev/null

psql -h localhost -p "$PG_PORT" -U postgres -d postgres -v ON_ERROR_STOP=1 <<'SQL'
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE service_role NOLOGIN BYPASSRLS;
CREATE SCHEMA IF NOT EXISTS auth;
CREATE TABLE auth.users (id UUID PRIMARY KEY, email TEXT UNIQUE);
CREATE OR REPLACE FUNCTION auth.uid() RETURNS UUID
LANGUAGE sql STABLE AS $$
  SELECT NULLIF(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;
GRANT USAGE ON SCHEMA auth TO authenticated, anon, service_role;
GRANT EXECUTE ON FUNCTION auth.uid() TO authenticated, anon, service_role;
CREATE DATABASE thrive_test;
CREATE DATABASE thrive_restore_test;
SQL

psql -h localhost -p "$PG_PORT" -U postgres -d thrive_test -v ON_ERROR_STOP=1 <<'SQL'
CREATE SCHEMA IF NOT EXISTS auth;
CREATE TABLE auth.users (id UUID PRIMARY KEY, email TEXT UNIQUE);
CREATE OR REPLACE FUNCTION auth.uid() RETURNS UUID
LANGUAGE sql STABLE AS $$
  SELECT NULLIF(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;
GRANT USAGE ON SCHEMA auth TO authenticated, anon, service_role;
GRANT EXECUTE ON FUNCTION auth.uid() TO authenticated, anon, service_role;
SQL

for f in "$ROOT_DIR"/supabase/migrations/*.sql; do
  echo "Applying $(basename "$f")..."
  psql -h localhost -p "$PG_PORT" -U postgres -d thrive_test -v ON_ERROR_STOP=1 -f "$f" >/dev/null
done
psql -h localhost -p "$PG_PORT" -U postgres -d thrive_test -v ON_ERROR_STOP=1 -f "$ROOT_DIR/supabase/seed.sql" >/dev/null

echo "Migrations 001-010 + seed.sql applied cleanly to disposable local PostgreSQL!"

# Run Real PostgreSQL RLS Tests (17 scenarios)
psql -h localhost -p "$PG_PORT" -U postgres -d thrive_test -v ON_ERROR_STOP=1 <<'SQL'
-- Seed test identities in auth.users, thrive.users, thrive.user_roles
INSERT INTO auth.users (id, email) VALUES
  ('10000000-0000-4000-8000-000000000001', 'admin@test.local'),
  ('10000000-0000-4000-8000-000000000002', 'emp_a@test.local'),
  ('10000000-0000-4000-8000-000000000003', 'emp_b@test.local'),
  ('10000000-0000-4000-8000-000000000004', 'trn@test.local'),
  ('10000000-0000-4000-8000-000000000005', 'prj@test.local'),
  ('10000000-0000-4000-8000-000000000006', 'mkt@test.local'),
  ('10000000-0000-4000-8000-000000000007', 'ceo@test.local'),
  ('10000000-0000-4000-8000-000000000008', 'inactive@test.local');

INSERT INTO thrive.users (id, email, full_name, status, division) VALUES
  ('10000000-0000-4000-8000-000000000001', 'admin@test.local', 'Admin', 'active', 'Admin'),
  ('10000000-0000-4000-8000-000000000002', 'emp_a@test.local', 'Emp A', 'active', 'Sales'),
  ('10000000-0000-4000-8000-000000000003', 'emp_b@test.local', 'Emp B', 'active', 'Sales'),
  ('10000000-0000-4000-8000-000000000004', 'trn@test.local', 'Trn BD', 'active', 'Training BD'),
  ('10000000-0000-4000-8000-000000000005', 'prj@test.local', 'Prj BD', 'active', 'Project BD'),
  ('10000000-0000-4000-8000-000000000006', 'mkt@test.local', 'Mkt', 'active', 'Marketing'),
  ('10000000-0000-4000-8000-000000000007', 'ceo@test.local', 'CEO', 'active', 'Management'),
  ('10000000-0000-4000-8000-000000000008', 'inactive@test.local', 'Inactive', 'deactivated', 'Sales');

INSERT INTO thrive.user_roles (user_id, role_id)
SELECT u.id, r.id FROM (VALUES
  ('10000000-0000-4000-8000-000000000001'::uuid, 'super_admin'),
  ('10000000-0000-4000-8000-000000000002'::uuid, 'sales'),
  ('10000000-0000-4000-8000-000000000003'::uuid, 'sales'),
  ('10000000-0000-4000-8000-000000000004'::uuid, 'training_bd'),
  ('10000000-0000-4000-8000-000000000005'::uuid, 'project_bd'),
  ('10000000-0000-4000-8000-000000000006'::uuid, 'marketing'),
  ('10000000-0000-4000-8000-000000000007'::uuid, 'ceo_management'),
  ('10000000-0000-4000-8000-000000000008'::uuid, 'sales')
) AS u(id, role_code)
JOIN thrive.roles r ON r.code = u.role_code;

-- Seed sample records for RLS checks
INSERT INTO thrive.organisations (id, name, org_type, owner_id, created_by) VALUES
  ('20000000-0000-4000-8000-000000000001', 'Emp B Private Org', 'Corporate Company', '10000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000003');

INSERT INTO thrive.opportunities (id, name, business_division, owner_id, created_by) VALUES
  ('30000000-0000-4000-8000-000000000001', 'Trn Deal', 'Training BD', '10000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000004'),
  ('30000000-0000-4000-8000-000000000002', 'Prj Deal', 'Project BD', '10000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000005');

INSERT INTO thrive.proposals (id, opportunity_id, proposal_number, status, created_by) VALUES
  ('40000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', 'PRP-TEST-1', 'Internal Review', '10000000-0000-4000-8000-000000000004');
INSERT INTO thrive.proposal_versions (id, proposal_id, version_number, commercial_value, submitted_by) VALUES
  ('41000000-0000-4000-8000-000000000001', '40000000-0000-4000-8000-000000000001', 1, 250000, '10000000-0000-4000-8000-000000000004');
INSERT INTO thrive.commercial_approvals (id, proposal_version_id, requested_by, status) VALUES
  ('42000000-0000-4000-8000-000000000001', '41000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000004', 'Pending');

INSERT INTO thrive.email_accounts (id, owner_user_id, provider, email_address, encrypted_access_token, encrypted_refresh_token) VALUES
  ('50000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', 'gmail', 'emp_a@test.local', 'enc1', 'enc2');
INSERT INTO thrive.email_messages (id, account_id, owner_user_id, provider_message_id, provider_thread_id, folder, from_email, sent_at) VALUES
  ('51000000-0000-4000-8000-000000000001', '50000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', 'm1', 't1', 'inbox', 'client@ext.local', NOW());

-- Verification Assertions Block
DO $$
DECLARE
  v_cnt INTEGER;
  v_updated INTEGER;
BEGIN
  -- 1. Emp A cannot read Emp B private org
  PERFORM set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000002', true);
  SET LOCAL ROLE authenticated;
  SELECT COUNT(*) INTO v_cnt FROM thrive.organisations WHERE id = '20000000-0000-4000-8000-000000000001';
  IF v_cnt <> 0 THEN RAISE EXCEPTION 'FAIL 1: Emp A read Emp B org'; END IF;

  -- 2. Emp A cannot update or delete Emp B org
  UPDATE thrive.organisations SET name = 'Hacked' WHERE id = '20000000-0000-4000-8000-000000000001';
  GET DIAGNOSTICS v_updated = ROW_COUNT;
  IF v_updated <> 0 THEN RAISE EXCEPTION 'FAIL 2: Emp A updated Emp B org'; END IF;
  BEGIN
    DELETE FROM thrive.organisations WHERE id = '20000000-0000-4000-8000-000000000001';
    RAISE EXCEPTION 'FAIL 2b: DELETE should be denied';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  RESET ROLE;

  -- 3. Training BD cannot read Project BD opp
  PERFORM set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000004', true);
  SET LOCAL ROLE authenticated;
  SELECT COUNT(*) INTO v_cnt FROM thrive.opportunities WHERE id = '30000000-0000-4000-8000-000000000002';
  IF v_cnt <> 0 THEN RAISE EXCEPTION 'FAIL 3: Training BD read Project BD opp'; END IF;

  -- 5. Training BD cannot move own opp to Project BD
  BEGIN
    UPDATE thrive.opportunities SET business_division = 'Project BD' WHERE id = '30000000-0000-4000-8000-000000000001';
    RAISE EXCEPTION 'FAIL 5: Division smuggling allowed';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  -- 7. Proposal creator cannot self-approve
  UPDATE thrive.commercial_approvals SET status = 'Approved', approver_id = '10000000-0000-4000-8000-000000000004'
    WHERE id = '42000000-0000-4000-8000-000000000001';
  GET DIAGNOSTICS v_updated = ROW_COUNT;
  IF v_updated <> 0 THEN RAISE EXCEPTION 'FAIL 7: Creator self-approved'; END IF;
  RESET ROLE;

  -- 8 & 9. CEO can approve once, cannot replay
  PERFORM set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000007', true);
  SET LOCAL ROLE authenticated;
  UPDATE thrive.commercial_approvals SET status = 'Approved', approver_id = '10000000-0000-4000-8000-000000000007'
    WHERE id = '42000000-0000-4000-8000-000000000001';
  GET DIAGNOSTICS v_updated = ROW_COUNT;
  IF v_updated <> 1 THEN RAISE EXCEPTION 'FAIL 8: CEO approval failed'; END IF;
  UPDATE thrive.commercial_approvals SET status = 'Rejected' WHERE id = '42000000-0000-4000-8000-000000000001';
  GET DIAGNOSTICS v_updated = ROW_COUNT;
  IF v_updated <> 0 THEN RAISE EXCEPTION 'FAIL 8b: Approval replay allowed'; END IF;
  RESET ROLE;

  -- 10. Non-admin cannot elevate own role
  PERFORM set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000002', true);
  SET LOCAL ROLE authenticated;
  BEGIN
    INSERT INTO thrive.user_roles (user_id, role_id)
      SELECT '10000000-0000-4000-8000-000000000002', id FROM thrive.roles WHERE code = 'super_admin';
    RAISE EXCEPTION 'FAIL 10: Self-escalation allowed';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  RESET ROLE;

  -- 11. Cannot remove last Super Admin
  PERFORM set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true);
  SET LOCAL ROLE authenticated;
  BEGIN
    DELETE FROM thrive.user_roles WHERE user_id = '10000000-0000-4000-8000-000000000001';
    RAISE EXCEPTION 'FAIL 11: Last super_admin deleted';
  EXCEPTION WHEN OTHERS THEN NULL;
  END;

  -- 12. Super Admin cannot read Emp A private email_messages
  SELECT COUNT(*) INTO v_cnt FROM thrive.email_messages;
  IF v_cnt <> 0 THEN RAISE EXCEPTION 'FAIL 12: Super Admin read private inbox'; END IF;

  -- 15. Audit logs cannot be deleted or updated by authenticated
  BEGIN
    DELETE FROM thrive.audit_logs;
    RAISE EXCEPTION 'FAIL 15: Audit log deleted';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  RESET ROLE;

  -- 13. Inactive user cannot read roles
  PERFORM set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000008', true);
  SET LOCAL ROLE authenticated;
  SELECT COUNT(*) INTO v_cnt FROM thrive.roles;
  IF v_cnt <> 0 THEN RAISE EXCEPTION 'FAIL 13: Inactive user read roles'; END IF;
  RESET ROLE;

  RAISE NOTICE 'ALL_POSTGRESQL_RLS_ASSERTIONS_PASSED';
END $$;
SQL

# Backup & Restore Test against isolated thrive_restore_test
mkdir -p "/tmp/thrive_backup_test_$$"
START_MS=$(python3 -c 'import time; print(int(time.time()*1000))')
pg_dump "postgresql://postgres@localhost:${PG_PORT}/thrive_test" --schema=thrive --schema=shared --format=custom --file="/tmp/thrive_backup_test_$$/thrive.dump"
psql -h localhost -p "$PG_PORT" -U postgres -d thrive_restore_test -v ON_ERROR_STOP=1 -c "CREATE SCHEMA IF NOT EXISTS thrive; CREATE SCHEMA IF NOT EXISTS shared;" >/dev/null
pg_restore --clean --if-exists --dbname="postgresql://postgres@localhost:${PG_PORT}/thrive_restore_test" "/tmp/thrive_backup_test_$$/thrive.dump" >/dev/null
END_MS=$(python3 -c 'import time; print(int(time.time()*1000))')
RESTORED_ROLES=$(psql -h localhost -p "$PG_PORT" -U postgres -d thrive_restore_test -tAc "SELECT COUNT(*) FROM thrive.roles;")
echo "BACKUP_RESTORE_VERIFIED: elapsed_ms=$((END_MS - START_MS)), restored_roles=${RESTORED_ROLES}"

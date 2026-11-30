# THRIVE — PostgreSQL Security Test Report

- **Static SQL Contract Tests (`tests/unit/migration-contract.test.ts`):** **Passed (`6/6`)** — verifies trigger idempotency, RLS enabled on every table, zero `USING (true)` policies, `audit_logs` immutability, `owner_user_id = auth.uid()` on private inbox, no `DELETE` grant on business tables, and `010` triggers/revocations.
- **Live PostgreSQL RLS Execution (`scripts/test-local-postgres-rls.sh`):** **`BLOCKED`** on this host.
  - *Attempted:* `bash scripts/test-local-postgres-rls.sh`
  - *Observed Error:* `initdb: error: program "postgres" is needed by initdb but was not found in the same directory as "/opt/homebrew/Cellar/libpq/18.6_2/bin/initdb"` and `DOCKER_NOT_RUNNING`.
  - *Status:* `LOCAL DATABASE VERIFIED` is **NOT** claimed. Re-run `bash scripts/test-local-postgres-rls.sh` once Docker Desktop or `postgresql@15` server is available, or against an isolated staging Supabase project (`OD-13`).

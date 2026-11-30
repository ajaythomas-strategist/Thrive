# THRIVE — Hosted Supabase Integration & Safety Plan

**Status:** Preparation Complete *(Awaiting Explicit Owner Approval Before Connecting or Migrating)*  
**Product:** THRIVE by KVJ Analytics  
**Milestone Baseline:** Preserves M1–M8 (`MASTER_IMPLEMENTATION_PLAN.md`)

---

## 1. M1 Code & Live Probe Inspection Findings
- **Supabase SSR Clients (`src/lib/supabase/client.ts`, `server.ts`):** Target `db: { schema: "thrive" }`, supporting `SUPABASE_SECRET_KEY` (with fallback to `SUPABASE_SERVICE_ROLE_KEY`) and `DATABASE_URL`.
- **Live Probe Results (`srlflfekiftfuteqegwf` — Dashboard shows `DayFlow`, `main`, `PRODUCTION`):**
  - `GET /auth/v1/settings` returned **200 OK**: `disable_signup: False` (public self-signup is currently enabled on `DayFlow`), `mailer_autoconfirm: False`, `external.email: True`.
  - `GET /rest/v1/` (default, `thrive`, `shared`, `task_management` profiles) returned **401** (`"Secret API key required"` — PostgREST OpenAPI schema listing requires `SUPABASE_SECRET_KEY`).
  - `DATABASE_URL` and `SUPABASE_SECRET_KEY` are `EMPTY` in `.env.local`, so `information_schema` / `pg_tables` inspection could not run yet.
- **Migration Safety Hardening Applied:**
  - Removed `REVOKE ALL ON SCHEMA task_management FROM PUBLIC;` from `001` so existing `DayFlow` / central schemas are never disrupted.
  - Added `DROP POLICY IF EXISTS ...` before every `CREATE POLICY` in `002` to make RLS migrations idempotent.

---

## 2. Hosted Project Safety Prerequisites (Mandatory Before Any Connection)
Before running any inspection or migration against the hosted project, the owner must confirm:
1. **Project Scope:** Whether this hosted Supabase project is dedicated to KVJ Analytics Central DB (`thrive` + `task_management`) or shared with other schemas/apps—and confirm it is **not** `UCT`.
2. **Backup Existence:** Confirm an encrypted pre-migration backup / snapshot exists.
3. **Exposed Schemas:** In Supabase Dashboard → API Settings, confirm `thrive` and `shared` are added to Exposed Schemas (and `task_management` is excluded from THRIVE).
4. **Prohibited Commands:** **Never** run `supabase db reset`, `DROP`, `TRUNCATE`, or destructive `ALTER` on the hosted project.

---

## 3. Pre-Migration Read-Only Inspection Plan
Once owner grants approval and provides `.env.local` access:
1. Inspect existing schemas (`SELECT schema_name FROM information_schema.schemata;`) to verify whether `thrive`, `shared`, or `task_management` already exist and confirm `UCT` is absent.
2. Inspect existing tables in `thrive` / `shared` (`SELECT schemaname, tablename FROM pg_tables WHERE schemaname IN ('thrive', 'shared', 'task_management');`) to detect any naming conflicts.
3. Check Supabase Auth settings (`enable_signup = false` for invitation-only enforcement).

---

## 4. Safe Migration Execution Plan (Pending Approval)
1. **Step 1 — Apply `20261128000001_m1_schemas_and_core_auth.sql`:** Creates `shared`, `thrive`, `task_management` schemas (`IF NOT EXISTS`), `shared.profiles`, `thrive.roles`, `permissions`, `role_permissions`, `users`, `user_roles`, `audit_logs`, triggers, and security functions (`is_active_user`, `has_role`, `record_audit_event`, `bootstrap_super_admin`).
2. **Step 2 — Apply `20261128000002_m1_rls_and_audit_policies.sql`:** Enables RLS on all 7 tables, revokes `UPDATE`/`DELETE` on `audit_logs`, and enforces active-user & anti-escalation policies.
3. **Step 3 — Apply `supabase/seed.sql`:** Seeds the 6 roles & 10 core permissions (`ON CONFLICT DO NOTHING`, zero hardcoded emails).
4. **Rollback / Recovery:** Pre-migration `pg_dump` backup + non-destructive compensating rollback script (disabling policies or dropping only newly created `thrive` M1 objects if an initial setup fails—never touching pre-existing schemas).

---

## 5. M1 Runtime Verification Plan (Hosted)
| Test Area | Already Passed (Offline/Unit) | Pending Hosted Runtime Verification |
| :--- | :--- | :--- |
| **Build, TS, ESLint** | **Passed** (`tsc`, `eslint`, `next build`) | Re-verify after `.env.local` connection |
| **RBAC, Isolation, Self-Approval, Mailbox** | **Passed** (9/9 Vitest unit tests) | Verify live BFF + PostgreSQL RLS enforcement |
| **Supabase Auth & Invitation-Only** | Code ready | Test invite, login, logout, block public signup |
| **Active/Deactivated User & IDOR** | Unit tested | Test deactivated user JWT rejection in live RLS & BFF |
| **Audit Log Immutability** | SQL written | Verify `authenticated` cannot `UPDATE`/`DELETE` `audit_logs` |
| **Super Admin Bootstrap** | SQL + route written | Test one-time bootstrap with `INITIAL_SUPER_ADMIN_EMAIL` |

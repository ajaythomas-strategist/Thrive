# THRIVE — Implementation Scratchpad

> **Purpose:** Working notes during active implementation (separate from formal architecture documents).

## Current Work
- **Status:** Autonomous Engineering (M0–M10 offline) completed: SQL/BFF aligned (`001`–`009` + `seed.sql`), security headers added (`next.config.ts`), backup script (`scripts/backup-thrive.sh`) and SQL contract tests (`37/37` Vitest) added, `11/11` Playwright E2E & `55/55` `next build` passed.
- **Hosted DB Status:** Zero changes executed against `srlflfekiftfuteqegwf` (`DayFlow` PRODUCTION).
- **Next Milestone:** Owner resolves `OD-13` (dedicated Supabase project vs `srlflfekiftfuteqegwf`), `OD-14` (server secrets + non-Git backup path), and `OD-15` (migration execution approval).

## Permanent Project-Level Credential Rule
- **Preserve All Existing Supabase Credentials:** Never delete, clear, reset, remove, revoke, rotate, or overwrite any existing Supabase credentials in `.env.local` or secure environment configurations throughout M1–M8. Inspect existing variable names first before any env update, keep `.env.local` gitignored, never print secrets, and never treat preserved credentials as permission to execute migrations or modify schemas without explicit owner approval.

## Temporary Technical Notes
- M1 Migrations created in `supabase/migrations/` (`001_m1_schemas_and_core_auth.sql`, `002_m1_rls_and_audit_policies.sql`, plus `supabase/seed.sql` & `supabase/config.toml`).
- Neutral placeholder `ThriveLogoPlaceholder` in use until owner provides official KVJ Analytics logo.
- `INITIAL_SUPER_ADMIN_EMAIL` remains empty in `.env.example` (never hardcoded).

## Next Actions
1. Owner reviews M1 foundation deliverables.
2. Owner either starts **Docker Desktop** to run local Supabase RLS/Auth tests, or approves proceeding to **M2 (CRM Foundation)** while deferring live DB/RLS tests to M8.

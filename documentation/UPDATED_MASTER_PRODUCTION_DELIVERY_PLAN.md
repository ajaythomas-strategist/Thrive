# THRIVE — Updated Master Production Delivery Plan (Realistic Effort)

| Phase | Scope | Implementation | Validation (Live DB/RLS/E2E) | External / Owner Wait | Contingency | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **P1: Supabase & Env (`OD-13`, `OD-14`)** | Provision dedicated Supabase project, populate `.env.local` & non-Git backup path | 0.5h | 0.5h | Owner-dependent | +1h | `OWNER APPROVAL REQUIRED` |
| **P2: Migrations `001`–`010` (`OD-15`)** | Apply migrations + `seed.sql`, run `scripts/test-local-postgres-rls.sh` against staging/local Postgres | 0.5h | 2.0h (17 RLS scenarios) | Owner approval | +1.5h | `BLOCKED` |
| **P3: Backup & Restore Drill (`OD-04`)** | Run `scripts/backup-thrive.sh` + `pg_restore` drill & record RTO | 0.5h | 1.0h | Non-Git storage | +0.5h | `BLOCKED` |
| **P4: Integrations (`OD-03`, `OD-06`, `OD-07`)** | Configure `pages.` subdomain, Google/Microsoft OAuth, `@BotFather` Telegram Bot | 3.0h | 2.0h | Provider review | +2.0h | `OWNER APPROVAL REQUIRED` |
| **P5: Staging `k6` & Production Launch (`OD-02`, `OD-11`)** | Staging `k6` 1,000-VU test, Security Advisor check, production deploy | 1.5h | 2.0h | Gate 8 approval | +1.5h | `BLOCKED` |
| **Total Realistic Remaining Effort** | **All P1–P5 Cutover & Verification** | **6.0h** | **7.5h** | **External** | **+6.5h** | **~13.5h–20h total** |

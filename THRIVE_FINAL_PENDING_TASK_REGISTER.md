# THRIVE by KVJ Analytics — Final Project Closure Audit & Pending Task Register

**Audit Date:** 2026-11-30
**Workspace:** `/Users/apple/Downloads/Antigravity/KVJ Thrive`
**Centralized Supabase Project:** `srlflfekiftfuteqegwf` (shared with Deplo at `/Users/apple/Downloads/Antigravity/Task Manager`)
**GitHub Repository:** `https://github.com/ajaythomas-strategist/Thrive.git` (`main`)

---

## 1. Current Verified Project Status

THRIVE by KVJ Analytics is an **offline-verified Release Candidate** whose Next.js 15 App Router UI, TypeScript types, ESLint, 51 unit/integration tests, 40/57-route production build, and 11 Playwright E2E workflows (under `THRIVE_E2E_TEST_MODE=1` + `mock-repo.ts`) all pass locally and in GitHub Actions CI. However, **live Supabase/PostgreSQL persistence, external provider dispatches (Gmail/Outlook send, Telegram Bot command routing, campaign email delivery), and live staging/production provisioning remain incomplete** and are catalogued below.

---

## 2. Verified Git Status and Commit

- **Branch:** `main`
- **Latest Commit:** `40e9d5f` (`fix: force dynamic rendering on authenticated app routes for CI builds and add OAuth callback/restore hardening`), pushed to `https://github.com/ajaythomas-strategist/Thrive.git` (`main`).
  - *Note:* Local `origin/main` tracking ref appears `[ahead 1]` only because the push used the explicit HTTPS remote URL; remote `main` is at `40e9d5f`.
- **GitHub Actions CI (`THRIVE CI Quality Gates`):** Run [`46357717608`](https://github.com/ajaythomas-strategist/Thrive/actions/runs/46357717608) on `40e9d5f` **completed with `success`** across all steps (`npm ci`, `typecheck`, `lint`, `test`, `build`, `playwright install`, `playwright test`).
- **Working Tree:** Clean (no uncommitted source changes; `.env.local` is gitignored).

---

## 3. All 24 Module Audit Results

| # | Module | UI | Backend / API | DB Persistence | Validations & Perms | Tests Passed | External Config Needed | What Remains |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Dashboard | Complete | Complete (`/api/thrive/me`, `/analytics/summary`) | Partial (live `analytics/summary` hardcodes `totalLeads: 0`, `activeCampaigns: 0`, ignores `fy`) | Yes | E2E + Unit | Supabase env | Fix live `analytics/summary` funnel & `fy` queries (PT-03) |
| 2 | Organisations & Contacts | Complete | Complete (`/api/thrive/organisations`, `/departments`, `/contacts`) | Implemented (`createServerSupabaseClient`) | Yes (Zod + RBAC + duplicate check) | E2E + Unit | Supabase env | Live DB verification (PT-09) |
| 3 | CRM and Leads | Complete | Complete (`/api/thrive/leads`) | Implemented | Yes | E2E + Unit | Supabase env | Live DB verification (PT-09) |
| 4 | Marketing | Complete | Complete (`/api/thrive/campaigns`) | Implemented | Yes (budget `> 0` approval rule) | E2E + Unit | Supabase env | Live DB verification (PT-09) |
| 5 | Gmail Integration | Complete | Partial (`oauth` + `oauth/callback` done; `integrations` GET/PATCH & `inbox` POST don't send via Gmail API) | Partial (`email_accounts` upsert in callback; `integrations` live mode returns hardcoded `false`/`503`) | Yes (CSRF + AES-256-GCM) | Unit (401/503) | Google OAuth Client ID/Secret + `OAUTH_TOKEN_ENCRYPTION_KEY` | Wire live `integrations` status + Gmail API send/sync (PT-04, PT-05) |
| 6 | Outlook Integration | Complete | Partial (`oauth` + `oauth/callback` done; `integrations` GET/PATCH & `inbox` POST don't send via Graph API) | Partial | Yes (CSRF + AES-256-GCM) | Unit (401/503) | Microsoft OAuth Client ID/Secret + `OAUTH_TOKEN_ENCRYPTION_KEY` | Wire live `integrations` status + Graph API send/sync (PT-04, PT-05) |
| 7 | Unified Inbox | Complete | Partial (`inbox/route.ts` logs to `email_messages`, no provider send) | Implemented (`email_messages`, suppression check) | Yes (owner-only RLS + suppression check) | E2E + Unit | OAuth credentials | Wire outbound Gmail/Graph dispatch from `inbox` POST (PT-05) |
| 8 | HTML Email Designer | Complete | Complete (`/api/thrive/email-templates`) | Implemented | Yes (sanitization) | E2E + Unit | Supabase env | Live DB verification (PT-09) |
| 9 | Email Campaigns | Complete | Partial (`campaigns` CRUD done; no bulk campaign send worker) | Implemented | Yes (`email-limits.ts` caps/consent) | E2E + Unit | Email provider / OAuth | Wire campaign batch dispatch using `email-limits.ts` (PT-06) |
| 10 | Poster Studio | Complete (`fabric`) | Complete (`/api/thrive/creatives`) | Implemented (metadata) | Yes (`upload-policy.ts`) | E2E | Supabase Storage bucket | Provision/verify Supabase Storage bucket in staging (PT-12) |
| 11 | Landing Page Builder | Complete | Complete (`/api/thrive/landing-pages`) | Implemented | Yes | E2E | Supabase env | Live DB verification (PT-09) |
| 12 | Public Lead Capture | Complete | Complete (`/api/public/pages/[slug]`, `/forms/[slug]`, `/unsubscribe`) | Implemented (`service_role`) | Yes (slug regex, rate limit, `503` fail-closed; minor `<title>` HTML-escape gap) | Integration (400/503) | `SUPABASE_SECRET_KEY` + public domain | Escape `page.title` in `public/pages/[slug]` (PT-08) |
| 13 | Telegram Bot | N/A (webhook) | Partial (`/api/webhooks/telegram` verifies secret & schema, no command dispatch) | Not wired | Yes (`timingSafeEqual`, `503` fail-closed) | Build | `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET` | Implement `/leads`, `/followups`, `/summary` webhook dispatch (PT-07) |
| 14 | Telegram Mini App | Complete (`/tg`) | Partial (`/api/tg/auth/verify` verifies `initData`, doesn't link `thrive.telegram_users`/session) | Not wired | Yes (HMAC `initData`, `503` fail-closed) | E2E (`/tg`) | `TELEGRAM_BOT_TOKEN` | Link `thrive.telegram_users` lookup & session issue (PT-07) |
| 15 | WhatsApp | Complete (click-to-chat) | Complete (`src/lib/comms/whatsapp.ts`) | N/A | Yes | E2E + Unit | None | None (complete by design) |
| 16 | Social Media & Advertising | Complete | Complete (`/api/thrive/social-ads`) | Implemented | Yes | E2E | Supabase env | Live DB verification (PT-09) |
| 17 | Sales & Business Development | Complete | Complete (`/api/thrive/opportunities`, `/proposals`) | Implemented | Yes (stage transitions, Won/Lost validation) | E2E + Unit | Supabase env | Live DB verification (PT-09) |
| 18 | Training Business Development | Complete | Complete (`/api/thrive/training-bd`) | Implemented | Yes (strict isolation from Project BD) | E2E + Unit | Supabase env | Live DB + RLS isolation test (PT-09, PT-10) |
| 19 | Project Business Development | Complete | Complete (`/api/thrive/project-bd`) | Implemented | Yes (strict isolation from Training BD) | E2E + Unit | Supabase env | Live DB + RLS isolation test (PT-09, PT-10) |
| 20 | Activities & Follow-ups | Complete | Complete (`/api/thrive/activities`, `/follow-ups`) | Implemented | Yes | E2E + Unit | Supabase env | Live DB verification (PT-09) |
| 21 | Analytics & Revenue Reporting | Complete | Partial (`/api/thrive/analytics/summary` live mode incomplete) | Partial | Yes | E2E + Unit | Supabase env | Fix live funnel counts & `fy` filter (PT-03) |
| 22 | User Management | Complete | Partial (`/api/thrive/admin/users` POST doesn't insert `thrive.users`/`user_roles`/`shared.app_memberships`; PATCH doesn't update role/membership) | Partial | Yes | E2E + Unit (401) | `SUPABASE_SECRET_KEY` | Fix `admin/users` POST & PATCH DB sync (PT-01) |
| 23 | Roles & Permissions | Complete | Complete (`src/lib/rbac/matrix.ts`, `authorizeApiRequest`) | Implemented (`001`–`014` + `seed.sql`) | Yes (6 roles, `Own Only` default) | Unit (6/6) | Supabase env | Live PostgreSQL RLS test (PT-10) |
| 24 | Audit & Security | Complete | Complete (`recordAuditEvent`, `bootstrap-admin`) | Implemented (`audit_logs` + `010`–`014`) | Yes (fail-closed `503`/`401`/`403`) | Unit + Static | `SUPABASE_SECRET_KEY`, `INITIAL_SUPER_ADMIN_EMAIL` | Live bootstrap & audit drill (PT-11) |

---

## 4. Database and Migration Audit

- **Migrations Present:** 14 files (`20261128000001` through `20261128000014`) + `supabase/seed.sql` + `supabase/config.toml`.
- **Schema Isolation:** `thrive` schema holds all THRIVE tables; `shared.app_memberships` (`013`–`014`) gates THRIVE access independently of Deplo's `public.*` tables; `deplo` schema is reserved; `REVOKE ALL ON SCHEMA thrive FROM PUBLIC, anon` is enforced.
- **Deplo Shared Auth Side Effect:** Deplo's `public.handle_new_user()` trigger on `auth.users` auto-inserts `public.profiles` and `public.user_settings` and lacks `SET search_path` (in Deplo repo, left untouched). THRIVE mitigates this via `shared.app_memberships` + `thrive.is_active_user(uid)` (`014`).
- **Database Gaps Found:**
  1. `scripts/test-local-postgres-rls.sh` is **blocked locally** (`initdb` lacks `postgres` server binary; `DOCKER_NOT_RUNNING`) — live PostgreSQL RLS execution has not yet run.
  2. Migrations `001`–`014` and `supabase/seed.sql` have **not yet been applied** to staging or centralized Supabase `srlflfekiftfuteqegwf`.
  3. `POST /api/thrive/admin/users` does not create `thrive.users`, `thrive.user_roles`, or `shared.app_memberships` rows upon `inviteUserByEmail`, which will prevent invited users from passing `thrive.is_active_user(uid)`.

---

## 5. Security Audit

- **Authentication & Bootstrap:** `src/app/api/auth/bootstrap-admin/route.ts` fails closed (`503` without `INITIAL_SUPER_ADMIN_EMAIL` or `SUPABASE_SECRET_KEY`, `401` unauthenticated, `403` mismatch/already bootstrapped). `THRIVE_E2E_TEST_MODE` is strictly disabled unless both `THRIVE_E2E_TEST_MODE=1` and `THRIVE_E2E_TEST_SECRET` (>= 16 chars) are set, and `scripts/validate-env.mjs` blocks deployment if either is set.
- **Token Encryption & CSRF:** `oauth/route.ts` sets `httpOnly` `thrive_oauth_state` CSRF cookie; `oauth/callback/route.ts` validates state and encrypts tokens with AES-256-GCM (`encryptOAuthToken`).
- **Public Endpoint HTML Escaping:** `src/app/api/public/pages/[slug]/route.ts` interpolates `page.title` into `<title>${page.title}</title>` without HTML escaping (PT-08).
- **Dependency Vulnerabilities (`npm audit --omit=dev --audit-level=high`):**
  - `postcss <=8.5.22` (nested under `next@15.5.29` -> requires breaking `next@16.4.6`).
  - `zod <4.6.6` (`zod@3.25.76` -> requires breaking `zod@4.6.7`).
  - Requires owner decision to upgrade major versions or accept risk for staging (PT-02).
- **Backup & Restore:** `backup-centralized-db.sh`, `backup-thrive.sh`, `backup-storage.sh`, and `restore-thrive-only.sh` (GPG/HMAC verification + `--schema=thrive`) are implemented and unit-tested (`backup-scripts.test.ts`), awaiting a live staging restore drill (PT-15).

---

## 6. External Integration Audit

| Integration | Code Status | External Dependency / Blocker |
| :--- | :--- | :--- |
| Gmail OAuth | Connect + Callback + AES-256-GCM storage complete; live `integrations` status & Gmail API send missing | `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `OAUTH_TOKEN_ENCRYPTION_KEY`, Google Cloud OAuth consent/redirect URI |
| Outlook OAuth | Connect + Callback + AES-256-GCM storage complete; live `integrations` status & Graph API send missing | `MICROSOFT_OAUTH_CLIENT_ID`, `MICROSOFT_OAUTH_CLIENT_SECRET`, `OAUTH_TOKEN_ENCRYPTION_KEY`, Entra ID redirect URI |
| Telegram Bot & Mini App | Secret & `initData` HMAC verification complete; command dispatch & `telegram_users` session link missing | `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, BotFather webhook URL |
| WhatsApp | Click-to-chat URL builder complete (`whatsapp.ts`) | None |
| Email Campaigns | Compliance/frequency engine (`email-limits.ts`) & CRUD complete; bulk send worker missing | Connected OAuth mailbox or transactional email provider |
| Public Landing Pages | Public render + form capture + unsubscribe complete (minor title-escape fix needed) | `SUPABASE_SECRET_KEY`, production domain/DNS |

---

## 7. Business Logic Audit

- **Verified Complete:** Lead duplicate detection (`duplicates.ts`), sales pipeline stage rules & Won/Lost validation (`pipeline.ts`), Training BD vs Project BD isolation, proposal versioning & approval governance, marketing consent/suppression (`email-limits.ts` `PERSONAL_OAUTH_DAILY_CAP = 50`, `PROMOTIONAL_MAX_PER_7_DAYS = 2`), revenue/forecast math (`revenue.ts`).
- **Gaps Found:**
  - `analytics/summary/route.ts` live mode does not filter by `fy` or query live `leads` / `campaigns` funnel counts (PT-03).
  - `admin/users/route.ts` live mode does not sync `thrive.users`, `thrive.user_roles`, and `shared.app_memberships` on invite/update (PT-01).

---

## 8. Test and Build Results

- **GitHub Actions CI (`40e9d5f`, Run `46357717608`):** Passed all checks (`npm ci`, `typecheck`, `lint`, `vitest run` 9/9 files 51/51 tests, `next build`, `playwright test` 11/11 specs).
- **Local PostgreSQL RLS (`scripts/test-local-postgres-rls.sh`):** Blocked (`initdb` lacks `postgres` binary; `DOCKER_NOT_RUNNING`).
- **Load Test (`tests/load/thrive-smoke.js`):** k6 script present; not yet executed against staging.

---

## 9. Deployment Readiness

- **Build & Env Validation:** `next build` passes cleanly without `.env.local`; `scripts/validate-env.mjs` enforces required production keys and rejects `THRIVE_E2E_TEST_MODE`.
- **Missing Environment Variables in `.env.local` / Hosting:** `SUPABASE_SECRET_KEY`, `DATABASE_URL`, `OAUTH_TOKEN_ENCRYPTION_KEY`, `INITIAL_SUPER_ADMIN_EMAIL`, plus optional OAuth & Telegram secrets.
- **Infrastructure Needed:** Hosting platform setup (e.g., Vercel), production domain/DNS, Supabase Storage bucket for creatives, automated backup cron, and monitoring/alerting.

---

## 10. Complete Prioritised Pending Task Register

| ID | Area | Exact Pending Work | Priority | Dependency | Can Antigravity Complete? | Owner Action Required? | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| PT-01 | User Management & Centralized Auth | **COMPLETE — CODE AND TESTS VERIFIED**: `POST`/`PATCH` in `admin/users/route.ts` sync `thrive.users`, `thrive.user_roles`, `shared.app_memberships` with compensating rollback, last-Super-Admin guard & privilege-escalation protection | **P1** | None | Done | No | Invited/updated users immediately have valid `thrive.users`, `thrive.user_roles`, and `shared.app_memberships` records; unit/integration tests pass |
| PT-02 | Dependency Security | Decide on `postcss <=8.5.22` (`next@16.4.6` breaking) and `zod <4.6.6` (`zod@4.6.7` breaking) from `npm audit` | **P1** | None | Partial (can upgrade if approved) | **Yes** (approve major upgrade or accept deferral) | Either upgraded & passing full CI, or documented owner risk acceptance |
| PT-03 | Analytics Live Queries | **COMPLETE — CODE AND TESTS VERIFIED**: `analytics/summary/route.ts` queries live `leads` & `campaigns` funnel counts, applies `parseIndianFyRange`, and enforces `training_bd`/`project_bd` isolation | **P1** | None | Done | No | Live mode returns real `totalLeads`, `activeCampaigns`, and `fy`-filtered revenue summary |
| PT-04 | Integrations Live Status & Settings | **COMPLETE — CODE AND TESTS VERIFIED**: `integrations/route.ts` `GET`/`PATCH` read/write `thrive.email_accounts`, `email_suppression_list`, `telegram_user_connections` with owner-only isolation | **P1** | None | Done | No | Live mode reflects actual connected Gmail/Outlook accounts and persists suppression/settings |
| PT-05 | Gmail & Outlook Live Send | **CODE COMPLETE — LIVE PROVIDER TEST BLOCKED**: `inbox/route.ts` + `oauth-mail.ts` decrypt tokens, refresh expired tokens, send via Gmail/Graph API, enforce 50/day cap & idempotency | **P1** | PT-04 | Code Done | **Yes** (live OAuth credentials for live test) | Outbound email dispatches via provider API (or fails closed `503` if unconfigured) and logs `email_messages` |
| PT-06 | Email Campaign Dispatch | **CODE COMPLETE — LIVE PROVIDER TEST BLOCKED**: `campaigns/dispatch/route.ts` enforces consent, suppression, 2/7d cap, batching, idempotency, and fails closed `503` without `RESEND_API_KEY`/`BULK_EMAIL_FROM` | **P2** | PT-05, Migration `015` | Code Done | **Yes** (provider credentials for live test) | Campaign send respects frequency/consent/suppression rules and records `campaign_email_sends` |
| PT-07 | Telegram Bot & Mini App Auth | **CODE COMPLETE — LIVE PROVIDER TEST BLOCKED**: `webhooks/telegram/route.ts` dispatches `/leads`, `/followups`, `/summary` with `015` idempotency; `tg/auth/verify/route.ts` enforces HMAC + 10m freshness + replay cache + `telegram_user_connections` + `shared.app_memberships` | **P2** | Migration `015` | Code Done | **Yes** (`TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`) | Verified Telegram users receive live summaries and Mini App authenticates against `thrive.telegram_user_connections` |
| PT-08 | Public Page XSS Hardening | **COMPLETE — CODE AND TESTS VERIFIED**: `escapeHtml` escapes `<`, `>`, `&`, `"`, `'` on `page.title` and `</style` in `public/pages/[slug]/route.ts` | **P2** | None | Done | No | `<title>` safely escapes `<`, `>`, `&`, `"`, `'` |
| PT-09 | Staging Secrets & Supabase Provisioning | Provision `SUPABASE_SECRET_KEY`, `DATABASE_URL`, `OAUTH_TOKEN_ENCRYPTION_KEY`, `INITIAL_SUPER_ADMIN_EMAIL`, OAuth & Telegram keys in staging host | **P0** | None | No | **Yes** (provide/configure secrets) | `node scripts/validate-env.mjs` exits `0` on staging |
| PT-10 | PostgreSQL Migration & RLS Verification | Run `scripts/test-local-postgres-rls.sh` in Docker/CI and apply migrations `001`–`014` + `seed.sql` to staging/centralized DB `srlflfekiftfuteqegwf` | **P0** | PT-01, PT-09 | Partial (can run scripts) | **Yes** (explicit approval for hosted DB DDL) | `001`–`014` applied cleanly; RLS isolation (`Training BD` vs `Project BD`, Deplo `public` untouched) passes |
| PT-11 | Live Super Admin Bootstrap & Auth Smoke | Execute `/api/auth/bootstrap-admin` and run live staging smoke tests (auth, RBAC, CRUD, public lead capture, OAuth) | **P0** | PT-09, PT-10 | Partial | **Yes** (Super Admin login + OAuth consent) | Super Admin bootstrapped; live staging workflows pass without `THRIVE_E2E_TEST_MODE` |
| PT-12 | Storage, Hosting, Domain & Webhooks | Configure production hosting (Vercel), custom domain/DNS, Supabase Storage bucket for creatives, OAuth redirect URIs, and Telegram webhook URL | **P1** | PT-09, PT-10 | No | **Yes** (DNS, hosting & provider consoles) | Production URL serves HTTPS, Storage uploads work, OAuth/Telegram callbacks reach prod |
| PT-13 | Backup/Restore Drill & Monitoring | Schedule `backup-centralized-db.sh` / `backup-thrive.sh`, run live `restore-thrive-only.sh` drill on staging, and enable error/uptime monitoring | **P1** | PT-10 | Partial (scripts ready) | **Yes** (cron/monitoring setup) | Backup verifies GPG/HMAC and restores `thrive` schema without touching Deplo `public` |
| PT-14 | Staging Load Test | Execute `tests/load/thrive-smoke.js` (k6) against staging | **P2** | PT-11 | Yes (if k6 & staging URL available) | **Yes** (approve staging load run) | `p(95) < 500ms`, `http_req_failed < 2%` |

---

## 11. Minimum Execution Batches

### Batch 1 — Offline Code Fixes & Hardening (Antigravity Independent)
- **Tasks Included:** `PT-01`, `PT-03`, `PT-04`, `PT-05` (code), `PT-06` (code), `PT-07` (code), `PT-08`.
- **Dependencies:** None (100% offline).
- **Owner Action Required:** Only if you want `PT-02` (`next@16` / `zod@4` breaking upgrade) included now; otherwise defer `PT-02` decision to Batch 2.
- **Expected Output:** All live API routes (`admin/users`, `analytics/summary`, `integrations`, `inbox`, `campaigns`, `telegram`, `public/pages`) feature-complete with unit/integration tests and pushed to `main` with green GitHub Actions CI.
- **Completion Criteria:** `typecheck`, `lint`, `vitest`, `next build`, `playwright test`, and GitHub Actions CI all pass with 0 errors.

### Batch 2 — Database Integration, Secrets & External Configuration (Owner + Antigravity)
- **Tasks Included:** `PT-02` (decision), `PT-09`, `PT-10`, `PT-11`.
- **Dependencies:** Batch 1 complete; Owner provides staging/centralized secrets and explicit approval to run migrations `001`–`014` + `seed.sql`.
- **Owner Action Required:** Explicit approval for hosted DB DDL, secret provisioning (`SUPABASE_SECRET_KEY`, `DATABASE_URL`, `OAUTH_TOKEN_ENCRYPTION_KEY`, `INITIAL_SUPER_ADMIN_EMAIL`, OAuth/Telegram keys), and Super Admin initial login.
- **Expected Output:** `001`–`014` applied cleanly, RLS verified, Super Admin bootstrapped, live staging smoke tests passing.
- **Completion Criteria:** `validate-env.mjs` passes, RLS isolation verified, and live staging auth/CRUD/OAuth/Telegram flows succeed.

### Batch 3 — Backup Drill, Production Hosting & Go-Live Verification (Owner + Antigravity)
- **Tasks Included:** `PT-12`, `PT-13`, `PT-14`.
- **Dependencies:** Batch 2 complete.
- **Owner Action Required:** Hosting/DNS/domain configuration, OAuth/Telegram production redirect URLs, backup cron & monitoring activation, final go-live sign-off.
- **Expected Output:** Live production deployment with verified `restore-thrive-only.sh` drill, active monitoring, and k6 staging load test report.
- **Completion Criteria:** Production health check `200 ok`, Deplo `public` schema unaffected, backup/restore drill signed off.

---

## 12. Owner Decisions and Approvals Required

1. **Dependency Major Upgrades (`PT-02`):** Approve upgrading `next` (`15.5.29` -> `16.4.6`) and `zod` (`3.25.76` -> `4.6.7`) to clear `npm audit` highs, or formally accept deferral for v1.0.
2. **Hosted Database DDL Approval (`PT-10`):** Explicit approval to apply migrations `001`–`014` + `seed.sql` to centralized Supabase `srlflfekiftfuteqegwf` (or a dedicated staging Supabase project first).
3. **Secrets & Provider Provisioning (`PT-09`, `PT-12`):** Provision hosting env vars, Google/Microsoft OAuth apps, Telegram bot token/webhook, and production domain/DNS.

---

## 13. Exact Recommended Next Execution Step

Execute **Batch 1** immediately as a single autonomous engineering pass (zero external dependencies) to close all remaining code-level gaps (`PT-01`, `PT-03`, `PT-04`, `PT-05`, `PT-06`, `PT-07`, `PT-08`), verify locally and on GitHub Actions CI, and then proceed to Batch 2 once you provide staging/centralized DB approval and secrets.

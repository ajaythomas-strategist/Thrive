# THRIVE — Security, Performance, Zero-Cost Validation & Quality Assurance

**Document Status:** Planning Stage 25 (Prompt 25)  
**Product:** THRIVE by KVJ Analytics  
**Scope:** Cross-Cutting Architecture, Security, Financial Integrity, Performance, Zero-Cost & QA Review of Prompts 01–24  
**Primary References:** All planning documents [`01-product-vision.md`](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/01-product-vision.md) through [`24-revenue-business-analytics.md`](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/24-revenue-business-analytics.md).

---

## 1. Full Architecture Review (Prompts 01–24)

### 1.1 Architectural Consistency & Evolution
- **Central Database Decision (Prompt 04):** Correctly supersedes Prompt 03's initial assumption of sharing `UCT`'s Supabase project. All documents from Prompt 04 onward consistently specify a **new, independent Central Supabase Database** housing `thrive` (THRIVE), `task_management` (Task Management), and minimal `shared` schemas—with **zero** dependency on `UCT` or `public`.
- **Unified Commercial Backbone:** Prompts 20, 21, 22, and 23 cleanly share `thrive.opportunities`, `thrive.proposals`, `thrive.activities`, and `thrive.follow_ups` without creating duplicate division-specific pipelines or task managers.
- **No Conflicting Requirements Found:** Lead status (Prompt 07), Opportunity stage (Prompt 20), and Operational boundaries (no LMS, attendance, payroll, sprints, or accounting) are consistent across all 24 documents.
- **MVP Complexity Watchpoints:** The **Fabric.js Poster Studio** (Prompt 13) and **Custom HTML Landing Page Builder** (Prompt 14) are the highest-effort frontend components in MVP; keeping them strictly scoped to MVP core capabilities (PNG/JPG export; CodeMirror 6 + `<iframe sandbox>`) prevents schedule bloat.

---

## 2. Central Database Security

- **Schema & Role Isolation:** `thrive` and `task_management` reside in separate schemas. Least-privilege PostgreSQL roles grant `USAGE` only on the app's own schema + read-only `shared` where needed, with **zero** cross-schema joins or grants.
- **API & Key Containment:** PostgREST exposes only permitted schemas; `service_role` keys are **never** placed in client bundles or public landing pages.
- **Row Level Security (RLS):** Enabled on every `thrive` business table (`organisations`, `contacts`, `leads`, `opportunities`, `proposals`, `activities`, `follow_ups`, `email_accounts`, etc.) as defence-in-depth behind the Next.js BFF.
- **Implementation Prerequisites:** Owner must provision the independent Central Supabase project, configure exposed schemas (`thrive`, `shared`), and supply connection details via server environment variables at implementation.

---

## 3. Authentication and RBAC Security

- **Core Controls (Prompt 05):** Invitation-only onboarding, one-time owner-supplied Super Admin bootstrap (no hardcoded admin), immediate session revocation on deactivation, `Own Only` default visibility, division isolation, and immutable `thrive.audit_logs`.

### 3.1 Conceptual Security Test Matrix
| # | Attack / Edge Scenario | Expected Security Behaviour |
| :--- | :--- | :--- |
| **1** | Training BD user requests Project BD Opportunity | BFF RBAC + RLS deny with `403 Forbidden`; `audit_logs` records denied attempt. |
| **2** | Project BD user requests Training BD Opportunity | BFF RBAC + RLS deny with `403 Forbidden`; zero data leaked. |
| **3** | Deactivated user sends old valid JWT | BFF checks `thrive.users.status` → immediately rejects with `401 Unauthorized` & clears session. |
| **4** | Executive attempts unauthorised CSV export | BFF checks `Export` permission → denies `403 Forbidden`; audited. |
| **5** | User attempts to approve their own restricted proposal | Server enforces `approver_id != submitted_by` (and `Approve` role) → `403 Forbidden`. |
| **6** | IDOR: User changes URL/API record ID to another user's private record | BFF + RLS ownership check fails → `403` / `404` without exposing record existence. |
| **7** | UI hides Admin/Publish button; user calls API directly | Server-side middleware enforces RBAC independently of UI → `403 Forbidden`. |

---

## 4. Sensitive Data and Secrets Management

- **Protected Secrets:** Supabase URL/anon/service-role keys, `EMAIL_TOKEN_ENCRYPTION_KEY` (AES-256-GCM), Google/Microsoft OAuth Client Secrets, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`, and future Meta/ESP keys.
- **Mandatory Rules:** Zero secrets in source code, Git, Markdown docs, client JS bundles, or logs. Separate `.env` configurations for Development, Testing, and Production.
- **Key Rotation & Handover:** Versioned encryption keys (`key_version`) for OAuth tokens; owner supplies secrets directly into hosting environment variables during deployment (never requested in planning).

---

## 5. Application and API Security

- **BFF Controls:** Authenticated session middleware, server-side RBAC, Zod schema validation on all inputs, parameterised Supabase/SQL queries (zero string concatenation), `HttpOnly`/`Secure`/`SameSite=Lax` cookies + Origin checks (CSRF), server-side pagination caps (max 100 rows), and safe `ILIKE`/trigram search.
- **High-Risk Endpoints Requiring Special Hardening:**
  - `POST /api/public/forms/[slug]` (rate limit, honeypot, 50 KB payload cap, opaque response).
  - `GET /api/public/unsubscribe` & `/api/public/t/c/...` (HMAC-signed tokens, strict redirect URL validation).
  - `POST /api/webhooks/telegram` (`X-Telegram-Bot-Api-Secret-Token` check).
  - `POST /api/tg/auth/verify` (`initData` HMAC + `auth_date` freshness).
  - File upload/download routes (MIME/extension allowlist, 2 MB email / 5 MB poster caps, authenticated signed URLs).

---

## 6. Email and Communication Security

Validated across Prompts 09–19:
- **Personal OAuth vs. Bulk:** Gmail/Outlook OAuth accounts (Prompt 09, 50/user/day cap) are **never** used for bulk marketing blasts. Bulk campaigns remain **disabled** until an approved bulk delivery provider is configured.
- **Consent & Frequency:** Email marketing requires explicit `Consented` status; promotional frequency cap remains **max 2 emails per recipient per rolling 7 days**; global suppression list cannot be bypassed.
- **Mailbox Privacy:** Super Admin & CEO **cannot** read private employee Gmail/Outlook mailboxes.
- **Honest Statuses:** WhatsApp `wa.me` link opening is **never** treated as confirmed delivery; Telegram Bot API acceptance is **never** treated as confirmed end-user reading.

---

## 7. Landing Page and Creative Security

- **Untrusted HTML/CSS/JS (Prompts 11, 13, 14, 15):**
  - *Email Designer:* Strips `<script>`, `<iframe>`, `<form>`, `on*`, `javascript:` URLs; HTML-escapes all merge fields.
  - *Landing Page Preview:* Renders inside `<iframe sandbox="allow-scripts">` (**no** `allow-same-origin` or `allow-top-navigation`) + strict CSP + external script allowlist/warnings.
  - *Published Pages:* Served on an isolated origin/route with strict CSP, zero auth cookies, zero Supabase keys, immutable published version snapshots, and privacy-conscious hashed IP retention for spam throttling.

---

## 8. Telegram Mini App Security

Validated against **Prompt 17**:
- Server-side `initData` HMAC-SHA256 verification using `TELEGRAM_BOT_TOKEN`, `auth_date` freshness check (e.g., 10 min) for replay protection, Prompt 16 1:1 `telegram_user_connections` verification, active `thrive.users` check, and full BFF RBAC enforcement. Disconnecting Telegram or deactivating the user immediately blocks Mini App access.

---

## 9. Database Integrity and Data Governance

- All conceptual entities reside strictly in `thrive` (no `UCT`, no `public`, no SQL/DDL here).
- **Verified Integrity Rules:** Unique constraints on normalised department names per org, unique slugs on landing pages, `idempotency_key` on background jobs/system activities/campaign recipients, immutable `proposal_versions` and `audit_logs`, soft-archival protection on referenced `creative_assets`, and non-destructive duplicate detection across Contacts/Leads/Opportunities.

---

## 10. Financial and Analytics Integrity

Validated against **Prompts 20–24**—required test assertions:
1. `Won` Opportunity status **never** populates `Collected Cash` (remains `N/A` without a verified payment feed).
2. Multiple `proposal_versions` for one Opportunity **never** sum together to inflate `Proposed Revenue`.
3. `Lost` and `On Hold` Opportunities are excluded from active pipeline and weighted forecasts.
4. `Incomplete Value` Opportunities are excluded from numeric forecast totals and flagged.
5. Training BD and Project BD revenue totals remain strictly isolated by division RBAC.
6. Missing spend/cost or missing numeric values display `N/A`—never silently replaced with `0`.

---

## 11. Performance and Scalability Review

> **Important:** The **1,000 concurrent simulated users** benchmark is a **load-testing design target**, not a guaranteed capacity claim on free-tier infrastructure.

| Load Tier | Focus | Proposed Response Targets *(Unverified until tested)* |
| :--- | :--- | :--- |
| **10–50 Users** | Normal KVJ team daily usage | Page load `< 2.0s`; API CRUD `< 300ms`; Search `< 400ms` |
| **100 Users** | Peak campaign / landing-page traffic | Dashboard `< 2.5s` (5-min cache); DB query `< 150ms` (indexed) |
| **1,000 Simulated** | k6 stress test (public forms + auth reads) | Identify Supavisor connection pool, Next.js serverless, and free-tier bottlenecks |

- **Key Optimisations:** Composite B-tree/trigram indexes, strict server-side pagination, Supavisor connection pooling, 5-minute dashboard aggregate cache, and async job batching.

---

## 12. Background Jobs and Automation

DB-backed queue (`thrive.background_jobs`) triggered by free cron / Supabase Edge Functions:
- **Workflows:** Email campaign dispatch (when provider configured), incremental email sync, Telegram notification queue, due/overdue follow-up digests, and landing-page analytics/cache refresh.
- **Controls:** Every job carries `idempotency_key`, `max_attempts` (e.g., 3–5), exponential backoff on transient `429`/`5xx`, immediate dead-letter (`Failed`) on permanent `4xx`, and Super Admin failed-job visibility—never assuming unlimited free cron invocations.

---

## 13. Zero-Cost Feasibility Validation

| Component / Service | Classification | Limit / Dependency to Verify at Implementation |
| :--- | :--- | :--- |
| **Next.js App & BFF** | **Existing resource** / **Free-tier dependency** | Hosting bandwidth, serverless timeout, and subdomain support. |
| **Central Supabase Project (DB, Auth, Storage)** | **Requires owner verification** | Free-tier 2-project org limit, 500 MB DB / 1 GB Storage / 50K MAU / 7-day pause rule. |
| **Google & Microsoft OAuth (1:1 Email)** | **Free-tier dependency** / **Owner-provided** | Google OAuth App Verification (if external `@gmail.com`), daily send caps. |
| **Telegram Bot API & Mini App** | **Free-tier dependency** | BotFather token by owner; ~30 msg/s global rate limit. |
| **WhatsApp Click-to-Chat (`wa.me`)** | **Existing resource** (₹0) | Manual user send only; no delivery receipts. |
| **CodeMirror 6, Fabric.js, MJML/React-Email** | **Existing resource** (MIT Open-Source) | Zero licensing cost; client-side execution. |
| **Bulk Email ESP / Meta / Google / LinkedIn Ads / WABA / AI Images** | **Future paid integration** / **Optional paid service** | **Disabled in v1**; requires explicit owner approval & external config. |

---

## 14. Backup, Recovery and Disaster Planning

- **Free-Tier Limitation:** Supabase Free tier does **not** include automated daily backups or Point-in-Time Recovery (PITR).
- **Mitigation:** Implement scheduled external `pg_dump` backups (stored securely off-DB) and periodic `thrive-assets` bucket exports, plus forward-only versioned migrations with tested rollback procedures. *Do not claim backups exist until configured and restore-tested.*
- **OAuth Recovery:** Encrypted tokens are recoverable from DB backups if `EMAIL_TOKEN_ENCRYPTION_KEY` is backed up securely in owner's password/secrets vault; otherwise users simply re-consent via OAuth.

---

## 15. Quality Assurance and Testing Strategy

- **A. Unit Tests (Vitest):** Revenue/weighted/conversion formulas, Zod schemas, stage transitions, RBAC permission helpers, merge-field escaping.
- **B. Integration Tests:** Supabase Auth + RLS policies, CRM deduplication, Proposal versioning, OAuth token encryption/refresh, Telegram webhook & `initData` HMAC, file upload validation.
- **C. End-to-End Tests (Playwright):** Lead → Opportunity → Proposal → Won; Training BD & Project BD flows; Follow-up completion; CEO Dashboard totals.
- **D. Security Tests:** Cross-division IDOR, XSS in Email/Landing Page previews, CSRF/Origin checks, public form rate-limiting/honeypot, OAuth token non-exposure.
- **E. Performance Tests (k6):** 10 / 50 / 100 / 1,000 simulated concurrent users against paginated lists, search, dashboards, and public form endpoints.
- **F. Regression Tests:** Automated suite verifying shared CRM/Activity changes do not break Training BD, Project BD, or Analytics.

---

## 16. Implementation Readiness Checklist

- **Owner-Dependent Prerequisites:**
  1. Provision new independent Central Supabase project & confirm free-tier slot/region.
  2. Confirm hosting platform & subdomain for isolated landing pages.
  3. Supply initial Super Admin email & official KVJ Analytics logo file.
  4. Configure Google Cloud / Microsoft Entra OAuth apps & Telegram `@BotFather` bot token (at implementation).
  5. Approve backup storage target & unresolved MVP defaults.
- **Developer Tasks (After Prompt 26 Approval):**
  1. Schema & RLS migrations (`thrive` only).
  2. Next.js scaffold, Auth/RBAC middleware, Secrets setup.
  3. Module-by-module build + automated QA suite.

---

## 17. Risk Register

| Risk ID | Description | Likelihood | Impact | Severity | Mitigation | Owner | Phase | Approval? |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **RSK-01** | Cross-division data leakage (Training vs. Project BD) | Medium | High | **Critical** | Dual BFF RBAC + PostgreSQL RLS + IDOR tests | Dev / Sec | MVP | No |
| **RSK-02** | Untrusted Landing Page JS XSS / token theft | Medium | High | **Critical** | `<iframe sandbox>` (no same-origin), isolated origin, CSP | Dev / Sec | MVP | No |
| **RSK-03** | Private employee mailbox exposure to Admin | Low | High | **High** | Owner-only RLS + AES-256-GCM tokens | Dev / Sec | MVP | No |
| **RSK-04** | Supabase Free-tier 2-project limit or storage cap | Medium | High | **High** | Verify org slot first; 2 MB/5 MB caps; no auto-upgrade | Owner | Pre-Impl | **Yes** |
| **RSK-05** | Free-tier lack of automated DB backups | High | High | **High** | Scheduled external `pg_dump` + restore test | Owner / Dev | MVP | **Yes** |
| **RSK-06** | Google OAuth verification delay for Gmail | Medium | Medium | **Medium** | Confirm Workspace vs. personal Gmail early | Owner | Pre-Impl | **Yes** |
| **RSK-07** | Public form spam / bot flood | High | Medium | **Medium** | Rate limit, honeypot, min-time check, IP-hash block | Dev | MVP | No |
| **RSK-08** | Won Revenue confused with Collected Cash | Medium | Medium | **Medium** | Explicit `N/A` label & KPI definitions | Dev / BA | MVP | No |

---

## 18. MVP / Phase 2 / Future Validation

The MVP roadmap across Prompts 01–24 is **lean, cohesive, and achievable at ₹0 additional software cost**, prioritising CRM, Leads, Training BD, Project BD, Opportunities/Proposals, Shared Activities/Follow-ups, 1:1 Gmail/Outlook, Email Designer, Sandboxed Landing Pages, WhatsApp Click-to-Chat, Telegram Bot/Mini App basics, and Executive Analytics—while keeping bulk ESP delivery, paid ad APIs, automated social publishing, AI image generation, and WABA strictly disabled in Phase 2/Future.

---

## 19. Unresolved Decisions (Owner Input Required Before Implementation)

| # | Decision | Implication | Recommended Default | Cost | Blocks Impl? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | Hosting & deployment environment | Determines SSR, cron, & subdomain support | Existing Next.js-compatible host (Vercel/Node) | ₹0 | **Yes** |
| **2** | Independent Central Supabase project slot | Required before creating `thrive` schema | New free-tier Supabase project (if slot free) | ₹0 (or Pro if approved) | **Yes** |
| **3** | Domain & isolated landing-page subdomain | Needed for origin isolation & OAuth redirects | Main app domain + `pages.` subdomain | ₹0 (existing DNS) | **Yes** |
| **4** | Email OAuth setup (Workspace vs. personal) | Determines Google OAuth verification timeline | Google Workspace / M365 internal OAuth | ₹0 | **Yes** |
| **5** | Telegram Bot ownership & token handover | Needed for Bot & Mini App `initData` | Owner creates bot via `@BotFather`, sets env | ₹0 | No *(for core CRM)* |
| **6** | Backup storage approach on Free tier | Protects against data loss without Pro plan | Automated `pg_dump` to private encrypted repo/drive | ₹0 | **Yes** |
| **7** | Monitoring & error tracking | Visibility into production failures | Hosting logs + `thrive` error/job tables | ₹0 | No |
| **8** | External bulk email provider approval | Bulk sending stays disabled until configured | Keep bulk sending disabled in MVP; use 1:1 | ₹0 | No |
| **9** | Paid infrastructure contingency | Prevents unexpected bills | Strict hard-stop until explicit owner approval | ₹0 | No |
| **10** | Load-testing environment | Needed for 1,000-user k6 simulation | Dedicated staging/test run post-MVP | ₹0 | No |

---

## 20. Final Readiness Assessment

- **Architecture Readiness:** **Ready for Implementation Planning** (Prompts 01–24 are internally consistent).
- **Security & Database Readiness:** **Ready with Conditions** (design is complete; requires owner Supabase provisioning and OAuth/secrets setup).
- **Zero-Cost Feasibility:** **Ready with Conditions** (₹0 software stack validated; depends on free-tier project slot & hosting verification).
- **Performance & QA Readiness:** **Ready for Implementation Planning** (targets and test plans defined; runtime security/performance is **unverified** until built and tested).

---

## 21. Acceptance Criteria
- **AC-QA-01:** Zero architectural conflicts or `UCT` dependencies exist across Prompts 01–25.
- **AC-QA-02:** All 7 RBAC/IDOR security scenarios and 6 financial-integrity assertions pass in automated QA before launch.
- **AC-QA-03:** Zero secrets exist in code, Git, client bundles, or logs.
- **AC-QA-04:** Sandboxed landing pages and sanitised email HTML block XSS and session theft.
- **AC-QA-05:** Backup/restore and k6 load tests (10/50/100/1,000 simulated users) are executed and documented post-build without claiming unverified capacity.
- **AC-QA-06:** MVP launches at ₹0 additional software cost with all paid integrations disabled behind Admin flags.

# THRIVE — Final Owner Decision Register

> **Purpose:** Central register of all remaining decisions and resources required from the owner. **No credentials are requested here**—they will be supplied securely into environment variables at Milestone 0 / implementation.

---

## 1. Decisions Required Before / During Milestone 0 (Blocking M1 Start)

| Decision ID | Question | Recommended Default | Business & Technical Impact | Cost Implication | Blocks | When Needed |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **OD-01** | Does KVJ's Supabase org have an available free-tier project slot? *(If unavailable, do not silently switch to another Postgres host—treat as a separate owner-approved architecture review.)* | New dedicated free-tier Supabase project (if slot available) | Enables `thrive` schema + Auth + Storage without touching `UCT`. | **₹0** *(or Pro ~$25/mo / alt-host review if approved)* | **M0 / M1** | M0 Gate 2 |
| **OD-02** | Which hosting platform will run THRIVE's Next.js app, and does it support SSR, cron, and subdomains? | Existing Next.js-compatible host (e.g., Vercel / existing VPS) | Determines BFF deployment, cron triggers, and isolated landing-page serving. | **₹0** (existing/free tier) | **M0 / M1** | M0 Gate 2 |
| **OD-03** | What primary domain and isolated landing-page subdomain (e.g., `pages.kvjanalytics...`) will be used, and in which Supabase region (e.g., `ap-south-1` Mumbai)? | `ap-south-1` (Mumbai) + separate `pages.` subdomain | Ensures low latency in India and strict origin/cookie isolation for landing pages. | **₹0** (existing DNS) | **M0 / M6** | M0 Gate 2 |
| **OD-04** | Where should scheduled encrypted `pg_dump` backups be stored (non-Git, access-restricted)? | Access-restricted encrypted cloud object bucket / private encrypted drive *(never Git)* | Protects against data loss on Supabase Free tier without storing dumps in Git. | **₹0** (existing storage) | **M0 / M1** | M0 Gate 2 |
| **OD-05** | What is the initial Super Admin email, and when will the official KVJ Analytics logo file be placed in the workspace? | Owner-supplied email + official logo asset | Required for M1 secure Admin bootstrap and KVJ brand kit. | **₹0** | **M1** | M0 / Start of M1 |

---

## 2. Decisions Required During Implementation (Milestones 3–7)

| Decision ID | Question | Recommended Default | Business & Technical Impact | Cost Implication | Blocks | When Needed |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **OD-06** | Will team members connect Google Workspace / M365 organisational emails (internal OAuth) or personal `@gmail.com` / `@outlook.com` (requiring Google OAuth Verification)? | Google Workspace / M365 internal OAuth | Internal apps avoid lengthy Google public OAuth verification delays. | **₹0** | **M5** | Before M5 |
| **OD-07** | Confirm `@BotFather` bot creation and server-side token handover for Telegram Bot & Mini App. | Owner creates bot via `@BotFather` and sets env vars | Enables personal Telegram alerts and Mini App `initData` verification. | **₹0** | **M5 / M7** | Before M5 |
| **OD-08** | Confirm commercial approval thresholds (discounts & deal value) and `Own Only` vs. `Same Division Read` default. | `Own Only` default; CEO approval for discount `> 10%` or deal `> ₹2,00,000` | Prevents unauthorised discounting and enforces strict division privacy. | **₹0** | **M3** | Before M3 |
| **OD-09** | Confirm the `2 MB` email-safe image cap and `5 MB` poster asset cap *(MJML `mjml-browser` is already approved as default email compiler)*. | `2 MB` email-safe / `5 MB` poster caps | Protects Supabase Free 1 GB storage quota while preserving poster quality. | **₹0** | **M5 / M6** | Before M5 |

---

## 3. Non-Blocking Future Decisions (Phase 2 / Post-MVP)

| Decision ID | Question | Recommended Default | Business & Technical Impact | Cost Implication | Blocks | When Needed |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **OD-10** | Which approved bulk email delivery provider (existing company SMTP vs. ESP free/paid tier) will be configured when bulk campaigns are enabled? | Keep bulk sending disabled in MVP; evaluate Brevo/Resend/SMTP later | Prevents personal OAuth mailbox suspension while keeping campaign prep ready. | **₹0** until enabled | Phase 2 | Post-MVP |
| **OD-11** | When should staging k6 load testing (up to 1,000 simulated users) and paid infrastructure contingencies be scheduled? | Post-MVP staging run before major team/ad scaling | Validates actual capacity before committing to any paid tier upgrades. | **₹0** (staging) | Future | Post-M8 |
| **OD-12** | Activation of Meta/Google/LinkedIn Ad APIs, WhatsApp Cloud API, or AI Image Generation. | Remain disabled until revenue & explicit owner approval | Prevents unapproved recurring SaaS or API spend. | **Paid** (Owner approval) | Future | Post-Revenue |

---

## 4. Production Readiness Gate Decisions Required Now (`2026-11-28`)

| Decision ID | Topic | Status | Required Action |
| :--- | :--- | :--- | :--- |
| **OD-13** | **Supabase Project Identity (`srlflfekiftfuteqegwf` vs Dedicated Project)** | `OWNER CONFIRMATION REQUIRED` | Confirm whether THRIVE will use a new dedicated Supabase project (`DEC-001`) or proceed with `srlflfekiftfuteqegwf` (`DayFlow` PROD, `DEC-010`) after read-only inspection. |
| **OD-14** | **Server-Side Secrets & Backup Target (`DEC-005` / `OD-04`)** | `BLOCKED` | Populate `SUPABASE_SECRET_KEY`, `DATABASE_URL`, `OAUTH_TOKEN_ENCRYPTION_KEY`, `INITIAL_SUPER_ADMIN_EMAIL` in `.env.local` and designate encrypted non-Git backup destination. |
| **OD-15** | **Migration & BFF Schema Alignment Approval** | `BLOCKED` | Approve fixing the 7 BFF-to-SQL column mismatches, missing `INSERT/UPDATE` RLS policies (`003`–`008`), and trigger idempotency (`001`, `003`) before any hosted DDL execution. |

# THRIVE — Updated Owner Decision Register

| ID | Decision Required | Recommended Option | Cost | Security Impact | Evidence Required Before Approval |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **OD-02** | Production hosting platform (Next.js SSR + cron + subdomains) | Vercel / existing Node SSR host | ₹0 (free/existing) | Must support HTTPS, server env secrets | Host confirmation |
| **OD-03** | Main domain + isolated `pages.` subdomain | Separate `pages.` origin for public landing pages | ₹0 (existing DNS) | Prevents cookie/origin XSS | DNS + SSL check |
| **OD-04** | Non-Git encrypted backup destination | Encrypted private cloud bucket / drive (never Git) | ₹0 | Protects PII & OAuth metadata | Restore test output |
| **OD-05** | Initial Super Admin email & official KVJ logo | Owner-supplied email + logo asset | ₹0 | Prevents hardcoded admin credentials | Bootstrap verification |
| **OD-06** | Gmail / Microsoft 365 OAuth app credentials | Internal Workspace/M365 OAuth | ₹0 | AES-256-GCM encrypted per-user tokens | OAuth callback test |
| **OD-07** | Telegram Bot (`@BotFather` token + webhook secret) | Create dedicated THRIVE bot | ₹0 | `timingSafeEqual` + HMAC `initData` | Webhook + `/tg` test |
| **OD-10** | Bulk email delivery provider (Phase 2) | Keep bulk sending disabled in MVP | ₹0 until enabled | Protects employee mailboxes | ESP selection |
| **OD-11** | Staging load test target (up to 1,000 VUs) | Staging-only `k6` run | ₹0 | Never target DayFlow PROD | Staging `k6` report |
| **OD-12** | Paid Ad / WhatsApp Cloud / AI Image APIs | Keep disabled until revenue | Paid | Prevents unapproved spend | Explicit sign-off |
| **OD-13** | Dedicated Supabase project vs `srlflfekiftfuteqegwf` (`DayFlow` PROD) | **Dedicated THRIVE Supabase project** | ₹0 (free slot) / ~$25/mo Pro | Eliminates DayFlow blast-radius coupling | Project ref confirmed |
| **OD-14** | Server-side secrets (`SUPABASE_SECRET_KEY`, `DATABASE_URL`, `OAUTH_TOKEN_ENCRYPTION_KEY`) | Populate in `.env.local` & prod secrets | ₹0 | Enables DB, audit & OAuth crypto | Env audit pass |
| **OD-15** | Live migration (`001`–`010`) & `seed.sql` execution approval | Run on dedicated project after backup | ₹0 | Enforces complete RLS & triggers | `test-local-postgres-rls.sh` / staging pass |

# THRIVE — Security Audit Report

**Date:** 2026-11-28  
**Scope:** Application auth, RBAC, public endpoints, HTTP headers, client/server secret separation, and dependency audit.

## 1. Security Controls Verified (`37/37` Vitest + `next.config.ts`)

1. **Production Auth & E2E Test-Auth Isolation:**
   - `isE2ETestAuthEnabled()` returns `false` unless `THRIVE_E2E_TEST_MODE=1` AND `THRIVE_E2E_TEST_SECRET` (>= 16 chars) are set on the server. `/api/test-auth/login` and `/api/test-auth/reset` return `404` otherwise.
2. **Public Endpoint Hardening:**
   - `/api/public/forms/[slug]`: Regex slug validation, 50 KB payload limit, sliding-window IP+slug rate limiter (`429` after 10 req/min), honeypot + render-time anti-spam, service-role fail-closed (`503`).
   - `/api/public/unsubscribe`: HMAC-SHA256 `verifyUnsubscribeToken()` using `crypto.timingSafeEqual()`, fails closed (`503`) without secret key.
   - `/api/webhooks/telegram`: Constant-time `x-telegram-bot-api-secret-token` check + Zod `update_id` payload validation.
   - `/api/tg/auth/verify`: Telegram `initData` HMAC-SHA256 + `auth_date` expiry validation.
3. **Security Headers (`next.config.ts`):**
   - Configured `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Content-Security-Policy` (`frame-ancestors 'none'`), and `poweredByHeader: false`.
4. **Secret Separation:**
   - `SUPABASE_SECRET_KEY` is never exposed to client bundles; `createServiceRoleSupabaseClient()` throws if called in a browser.

## 2. Dependency Audit (`npm audit --omit=dev`)

- **Observed:** 3 vulnerabilities (1 moderate, 2 high: `postcss <=8.5.22` via `next@15`, `zod <4.6.6`).
- **Disposition:** Both require breaking major upgrades (`next@16`, `zod@4`). Deferred pending explicit owner approval per engineering policy; payload size caps (50 KB / 100 KB) mitigate oversized-collection memory exhaustion in `zod@3`.

## 3. Remaining Security Verification Pending Live DB

- Live PostgreSQL RLS execution tests against Supabase Auth JWTs (`PARTIALLY VERIFIED` offline via SQL contract tests; `NOT VERIFIED` against live Postgres).

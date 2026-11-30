# THRIVE — Application Security Audit (OWASP ASVS 5.0 & API Top 10)

- **Authentication & Session:** `middleware.ts` + `authorizeApiRequest()` enforce Supabase JWT + active user status; `isE2ETestAuthEnabled()` is strictly `false` unless both `THRIVE_E2E_TEST_MODE=1` and `THRIVE_E2E_TEST_SECRET` (>=16 chars) are set on server (`/api/test-auth/*` returns `404` otherwise).
- **Public Endpoint Hardening:**
  - `/api/public/forms/[slug]`: Regex slug check, 50 KB cap, IP+slug sliding-window rate limiter (`429` after 10 req/min), honeypot + render-time check, service-role `503` fail-closed.
  - `/api/public/unsubscribe`: HMAC-SHA256 `verifyUnsubscribeToken()` (`timingSafeEqual`), `503` fail-closed.
  - `/api/webhooks/telegram`: `timingSafeEqual` secret header check + Zod `update_id` validation.
  - `/api/tg/auth/verify`: Telegram `initData` HMAC-SHA256 + freshness check.
- **Security Headers (`next.config.ts`):** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`, `poweredByHeader: false`.
- **Service-Role Isolation:** `createServiceRoleSupabaseClient()` throws if called in browser; never imported in client components.

# THRIVE — Functional & QA Test Strategy

1. **Unit & Contract Tests (Vitest — `npm test`):** Domain rules, RBAC matrix, financial integrity (`actual_close_date`), security helpers, and SQL migration/RLS contract assertions (`38/38` tests).
2. **API Integration Tests (Vitest):** Unauthenticated `401`, unconfigured `503`, public form validation/honeypot, unsubscribe HMAC, Telegram webhook secret.
3. **Browser E2E Tests (Playwright — `npx playwright test`):** 4 unauthenticated/public + 7 authenticated full-stack workflows against isolated `THRIVE_E2E_TEST_MODE=1` + `mock-repo.ts` (`11/11` tests).
4. **Live PostgreSQL & RLS Tests (Pending `OD-13`–`OD-15`):** Multi-role JWT queries against migrated dedicated Supabase instance.
5. **Load Testing (`k6` — `tests/load/thrive-smoke.js`):** Staging-only ramp to 1,000 simulated concurrent users.

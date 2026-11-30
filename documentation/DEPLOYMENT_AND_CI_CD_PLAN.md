# THRIVE — Deployment & CI/CD Plan

- **CI Pipeline:** [.github/workflows/thrive-ci.yml](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/.github/workflows/thrive-ci.yml) runs `typecheck`, `lint`, `vitest`, `next build`, and `playwright test` on push/PR.
- **Environments:** Development (`.env.local` + local test mode) → Staging (dedicated Supabase staging + `k6` load test) → Production (dedicated Supabase PROD + `pages.` isolated subdomain).
- **Security Headers:** Configured in [next.config.ts](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/next.config.ts).
- **Pre-Launch Checklist:** Confirm `OD-13`–`OD-15`, verify `/api/health` returns `200`, confirm `THRIVE_E2E_TEST_MODE` is unset in production, and verify encrypted backup + restore.

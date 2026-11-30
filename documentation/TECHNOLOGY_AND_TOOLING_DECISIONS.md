# THRIVE — Technology & Tooling Decisions

| Tool | Purpose | License | Cost | Status |
| :--- | :--- | :--- | :--- | :--- |
| Next.js 15.5.29 + React 19 | SSR App Router + BFF Route Handlers | MIT | ₹0 | Mandatory (Active) |
| TypeScript 5.8 (`strict`) | Static type safety | Apache-2.0 | ₹0 | Mandatory (Active) |
| Tailwind CSS v4 | UI styling | MIT | ₹0 | Mandatory (Active) |
| Zod 3.24 | Schema-first API & env validation | MIT | ₹0 | Mandatory (Active) |
| `@supabase/ssr` & `supabase-js` | Auth, RLS Postgres, Storage | MIT | ₹0 | Mandatory (Active) |
| `fabric` 7.4 + `@uiw/react-codemirror` 4.25 | Poster Studio & Landing Page Editor | MIT | ₹0 | Mandatory (Active) |
| Vitest 3.1 + Playwright 1.51 | Unit, contract & E2E browser testing | MIT / Apache-2.0 | ₹0 | Mandatory (Active) |
| GitHub Actions (`.github/workflows/thrive-ci.yml`) | Automated CI quality gates | Free tier | ₹0 | Mandatory (Configured) |
| Grafana `k6` (`tests/load/thrive-smoke.js`) | Staging load testing (up to 1,000 VUs) | AGPL-3.0 | ₹0 | Optional / Staging |
| `pg_dump` + `gpg` (`scripts/backup-thrive.sh`) | Encrypted non-Git database backups | PostgreSQL / GPL | ₹0 | Mandatory (Ops) |

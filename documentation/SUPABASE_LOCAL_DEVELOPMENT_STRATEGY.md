# THRIVE — Supabase Local Development & Security Strategy

**Status:** Reconciled Strategy (M0)  
**Zero `UCT` Dependency:** All local and hosted work targets only `thrive`, `task_management` (stub), and `shared` schemas.

---

## 1. Verified Local Docker & Supabase CLI Evidence (Read-Only Check)
- **Docker CLI:** Installed (`/opt/homebrew/bin/docker`, `Docker version 29.9.3, build 5457199aa5`).
- **Docker Engine / Daemon:** **Not running** (`docker info` returned: `failed to connect to the docker API at unix:///var/run/docker.sock; check if the path is correct and if the daemon is running: dial unix /var/run/docker.sock: connect: no such file or directory`).
- **Supabase CLI:** Installed (`/opt/homebrew/bin/supabase`, version `3.0.0`; `v3.4.0` available).

### Practical Local Approach
- **If Docker Desktop / Engine is started by the user:** Run local Supabase (`supabase start`) for full local PostgreSQL, Auth, Storage (`thrive-assets`), migrations, and RLS testing in M1–M7 without any hosted credentials.
- **While Docker Engine is stopped:** Author versioned SQL migrations, RLS policies, functions, triggers, and seeds offline in `supabase/migrations/`, and run Vitest/Playwright tests against repository abstractions/mocks—never substituting an external/production database.

---

## 2. Five-Tier Credential Security Model

| Credential / Secret | Scope & Purpose | Security Rule |
| :--- | :--- | :--- |
| **1. Supabase Project URL & Publishable Key** | Client/app configuration | Safe for public Next.js config (`NEXT_PUBLIC_*`); enforces RLS. |
| **2. User JWT** | Normal authenticated user requests | Passed per request; PostgreSQL RLS enforces `auth.uid()`, `Own Only`, & division scope. |
| **3. Supabase Secret / Service Role Key** | Server-only, narrowly scoped privileged ops (public form insert, TG webhook, OAuth BFF, bootstrap) | **Strictly server-only.** Never exposed to browsers; **never** used as a substitute for user-level RLS. |
| **4. Database Migration Credentials** | Applying SQL migrations (`supabase db push` / CLI) | Separate DB connection credentials used only during migration execution. |
| **5. `OAUTH_TOKEN_ENCRYPTION_KEY`** | Dedicated AES-256-GCM key for Gmail/Outlook OAuth tokens | **Dedicated app key.** Never reuse the Supabase Service Role Key for encryption. |

*(Zero credentials may ever appear in documentation, source code, Git history, browser bundles, or logs.)*

---

## 3. Local vs. Hosted-Only Test Matrix

| Test Category | Local (M1–M7, Docker Running) | Local (M1–M7, Docker Stopped) | Hosted Supabase (M8) |
| :--- | :--- | :--- | :--- |
| **Unit Tests (Formulas, Zod, RBAC, Escaping)** | Yes | Yes | Yes |
| **SQL Migration & Trigger Syntax / Execution** | **Yes** (`supabase db reset`) | Offline SQL review only | **Yes** (Live) |
| **PostgreSQL RLS & IDOR Policy Execution** | **Yes** (Local Postgres) | Mocked BFF tests only | **Yes** (Live) |
| **Auth Signup/Invite, JWT & Deactivation** | **Yes** (Local GoTrue) | Mocked Auth tests only | **Yes** (Live + SMTP) |
| **Storage (`thrive-assets`) Upload/Signed URL** | **Yes** (Local Storage) | Mocked Storage only | **Yes** (Live Quotas) |
| **Live OAuth (Gmail/Outlook) & Telegram Bot** | Optional (with dev keys) | Mocked | **Yes** (M8 / Live) |
| **1,000-User k6 Load Test & `pg_dump` Restore** | Staging / Local benchmark | N/A | **Yes** (Staging/M8) |

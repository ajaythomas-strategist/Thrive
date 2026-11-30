# THRIVE — Environment Configuration Audit (Read-Only)

**Audit Date:** 2026-11-28  
**Security Rule:** Variable names and presence status only. Zero secret values are printed or stored in documentation.

---

## 1. Environment Variable Inventory

| Variable | `.env.local` Status | Other Secure Env / Deployment Config | Notes & Impact |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_APP_NAME` | `SET` | N/A | Public display name (`THRIVE by KVJ Analytics`). |
| `NEXT_PUBLIC_APP_URL` | `SET` | Deployment URL pending (`OD-02`) | Local URL configured (`http://localhost:3000`). |
| `NEXT_PUBLIC_SUPABASE_URL` | `SET` | `Cannot be verified` | Points to `srlflfekiftfuteqegwf` (`DayFlow` PROD). |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `SET` | `Cannot be verified` | Client-safe publishable key configured. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `Not configured` | `Cannot be verified` | Project standardises on `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. |
| `SUPABASE_SECRET_KEY` | `Missing from .env.local` (`EMPTY`) | `Cannot be verified` | **Blocks** `recordAuditEvent` DB writes, `bootstrap-admin`, `admin/users` invite, `public/forms/[slug]`, `public/unsubscribe`. |
| `DATABASE_URL` | `Missing from .env.local` (`EMPTY`) | `Cannot be verified` | **Blocks** read-only DB inspection (`BEGIN READ ONLY`) and migration execution. |
| `OAUTH_TOKEN_ENCRYPTION_KEY` | `Missing from .env.local` (`EMPTY`) | `Cannot be verified` | **Blocks** M5 Gmail/Outlook OAuth token AES-256-GCM encryption & HMAC unsubscribe secret. |
| `INITIAL_SUPER_ADMIN_EMAIL` | `Missing from .env.local` (`EMPTY`) | `Cannot be verified` | **Blocks** `/api/auth/bootstrap-admin` (`OD-05`). |
| `THRIVE_DEFAULT_VISIBILITY` | `SET` | N/A | Configured to `own_only` (`DEC-006`). |
| `THRIVE_E2E_TEST_MODE` | `Not configured` (unset) | Only injected in `playwright.config.ts` `webServer.env` | Must remain **unset** in production and `.env.local`. |
| `THRIVE_E2E_TEST_SECRET` | `Not configured` (unset) | Only injected in `playwright.config.ts` `webServer.env` | Must remain **unset** in production and `.env.local`. |
| `TELEGRAM_BOT_TOKEN` | `Not configured` | `Cannot be verified` | **Blocks** `/api/tg/auth/verify` (`503`) and Telegram Bot (`OD-07`). |
| `TELEGRAM_WEBHOOK_SECRET` | `Not configured` | `Cannot be verified` | **Blocks** `/api/webhooks/telegram` (`503`). |

# THRIVE — C4 Architecture Views

## 1. System Context & Container Diagram
```mermaid
flowchart TB
  User["THRIVE Staff (6 Roles)"] -->|"HTTPS / TLS"| NextApp["Next.js 15 App Router + BFF"]
  Prospect["Public Prospect"] -->|"HTTPS (Isolated Origin)"| PagesSub["pages.kvjanalytics.* (OD-03)"]
  PagesSub -->|"POST /api/public/forms/[slug]"| NextApp
  TGUser["Telegram User"] -->|"Mini App initData / Bot"| NextApp
  NextApp -->|"User JWT (RLS)"| SupaDB["Supabase PostgreSQL (thrive + shared)"]
  NextApp -->|"Auth Session"| SupaAuth["Supabase Auth"]
  NextApp -->|"Assets (2MB/5MB)"| SupaStore["Supabase Storage"]
  NextApp -->|"Encrypted OAuth (OD-06)"| Mail["Gmail / Microsoft 365"]
  NextApp -->|"Bot API (OD-07)"| Telegram["Telegram Bot API"]
```

## 2. Trust Boundaries
- **Browser ↔ BFF:** Untrusted client boundary; validated by `middleware.ts` + `authorizeApiRequest()` + `zod` schemas.
- **Public Origin (`pages.`) ↔ Main Origin:** Isolated subdomain prevents untrusted landing-page HTML/JS from accessing THRIVE auth cookies.
- **BFF ↔ PostgreSQL:** User-JWT `createServerSupabaseClient()` enforces RLS; `createServiceRoleSupabaseClient()` is restricted strictly to server-only audit logging, `bootstrap-admin`, `admin/users` invite, and public intake/unsubscribe.

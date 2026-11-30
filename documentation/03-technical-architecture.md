# THRIVE — Technical Architecture & Technology Selection

**Document Status:** Planning Stage 03 (Prompt 03)  
**Product:** THRIVE  
**Brand:** THRIVE by KVJ Analytics  
**Tagline:** *Manage Growth. Build Success.*  
**Product Type:** Multi-user Marketing, CRM, Sales and Business Development Platform  
**Primary References:**  
- [01-product-vision.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/01-product-vision.md)  
- [02-complete-business-requirements.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/02-complete-business-requirements.md)

---

## 1. Executive Summary

This document defines the complete technical architecture and technology selection for **THRIVE by KVJ Analytics**. It translates the product vision and business requirements into a secure, modular, multi-user SaaS architecture that adheres strictly to the **zero-additional-cost** mandate for v1.

The proposed architecture reuses KVJ Analytics' existing **Supabase (PostgreSQL, Auth, Storage, Edge Functions)** project and existing **web hosting** resources, isolating all THRIVE data inside a dedicated **`thrive` PostgreSQL schema** while leaving the existing **`UCT` schema** completely untouched. For the application tier, **Next.js (App Router) with React, TypeScript, and Tailwind CSS** provides a unified, responsive frontend and a secure server-side Backend-for-Frontend (BFF) API layer—eliminating the need for a separate paid backend server.

Security is built in across every boundary: user-created landing page HTML/CSS/JS is treated as untrusted content and isolated via sandboxed previews and separate-origin/CSP-hardened serving; Super Admin privileges are strictly separated from private user Gmail/Outlook mailboxes; and all paid external services (AI image generation, bulk email SaaS, WhatsApp Business API, and paid ad APIs) remain disabled behind Admin-only feature flags.

---

## 2. Architecture Objectives

1. **Zero Additional Cost (v1):** Reuse existing Supabase and hosting infrastructure; rely on free/open-source libraries and free official APIs.
2. **Strict `UCT` Isolation:** Keep THRIVE completely separated from the existing `UCT` schema and application at the database, API, and deployment levels.
3. **Multi-User & RBAC from Day One:** Enforce role-based, ownership-based, team-based, and division-based access controls across all layers.
4. **Mailbox Privacy Separation:** Prevent Super Admins from reading other users' private Gmail/Outlook mailboxes.
5. **Untrusted Content Isolation:** Sandbox user-created landing page HTML/CSS/JS so it cannot access THRIVE sessions, secrets, or database.
6. **Modular & Maintainable:** Cleanly separate Marketing, CRM, Training BD, Project BD, Sales, Communications, Creative Studio, Landing Pages, and Analytics.
7. **Responsive Cross-Device UX:** Support desktop, tablet, and mobile viewports consistently.
8. **Query & Operational Efficiency:** Use indexed queries, pagination, connection pooling, and lightweight caching.
9. **Resilient Background Processing:** Support throttled email campaigns, OAuth sync, and follow-up reminders with idempotency and retries within free-tier limits.
10. **Future Scalability:** Design cleanly for a **1,000 concurrent simulated user load-testing objective** without premature paid infrastructure.
11. **Observability & Auditability:** Maintain immutable audit logs for security-sensitive actions and structured error/integration logs.

---

## 3. Existing Technology Assessment

### 3.1 Database and Backend (Existing Supabase Project)
- **PostgreSQL + Dedicated `thrive` Schema:** Reusing the existing Supabase PostgreSQL instance avoids spinning up a second paid project. A dedicated `thrive` schema cleanly namespaces all THRIVE tables, views, and functions away from `UCT`.
- **Supabase Authentication:** Provides battle-tested email/password login, JWT sessions, password reset, and user lifecycle management at zero extra cost—subject to verifying user limits and SMTP/email-auth quotas on the existing project during Prompt 04.
- **Supabase Row Level Security (RLS):** Enforces row-level ownership, team, and division policies directly in PostgreSQL as a defence-in-depth layer alongside server-side API checks.
- **Supabase Storage:** Suitable for official KVJ brand assets and user-uploaded creative images, *subject to verifying existing storage quota and bandwidth limits* in Prompt 04.
- **PostgreSQL Functions & Triggers:** Used sparingly and only where justified (e.g., `updated_at` timestamps, atomic lead-to-opportunity conversion audit helpers, or sequence generation), keeping complex business orchestration in the application/API layer for testability.

### 3.2 Frontend Evaluation
| Option | Strengths | Limitations | Fit for THRIVE |
| :--- | :--- | :--- | :--- |
| **Next.js (App Router) + React + TypeScript + Tailwind CSS** | Unified frontend + secure server-side Route Handlers (BFF), SSR/CSR flexibility, strong ecosystem, TypeScript safety, rapid responsive UI with Tailwind. | Slightly higher conceptual complexity (Server vs. Client components) than plain SPA. | **Recommended** — eliminates need for a separate backend server for OAuth, webhooks, and form ingestion. |
| **Vite + React (SPA) + Separate Backend** | Fast local dev, simple mental model. | Requires a separate backend service (cost/ops overhead) for OAuth secrets, Gmail/Outlook sync, and landing-page form ingestion. | Not recommended without a separate backend. |

### 3.3 Backend & Worker Evaluation
- **Next.js Server-Side Route Handlers (BFF):** Ideal for authenticated CRUD orchestration, OAuth callbacks (Google/Microsoft), encrypted token handling, public landing-page form ingestion, and Telegram webhooks—running within existing hosting.
- **Supabase Edge Functions:** Ideal for lightweight, isolated async triggers, scheduled cron invocations, or webhook listeners close to the database, within existing Supabase invocation quotas.
- **PostgreSQL Functions:** Reserved for atomic data integrity and RLS helper functions.
- **Layer Responsibility Split:**
  - *Frontend:* UI rendering, client-side form UX validation, optimistic/loading states, sandboxed HTML preview.
  - *Backend (BFF / Edge Functions):* Auth/RBAC verification, business rules, OAuth token encryption/refresh, Gmail/Outlook/Telegram API calls, rate limiting, public form ingestion.
  - *Database (PostgreSQL + RLS):* Schema isolation (`thrive`), relational integrity, RLS enforcement, indexing, pagination.
  - *Background Workers:* Throttled email campaign dispatch, inbox sync, due/overdue reminder generation.

---

## 4. Recommended Technology Stack

| Layer | Selection | Classification |
| :--- | :--- | :--- |
| **Frontend Framework** | Next.js (App Router) + React 18+ | Free / Open-Source (Existing Hosting) |
| **Language** | TypeScript (strict mode) | Free / Open-Source |
| **Styling & UI** | Tailwind CSS + Accessible UI Primitives (e.g., Radix/shadcn pattern) | Free / Open-Source |
| **Validation** | Zod (shared client/server schemas) | Free / Open-Source |
| **Backend / BFF API** | Next.js Route Handlers + Server Actions | Free / Open-Source (Existing Hosting) |
| **Async / Edge Workers** | Supabase Edge Functions + DB-backed job queue | Existing Resource / Free-Tier Dependent |
| **Database** | Existing Supabase PostgreSQL (`thrive` schema) | Existing Resource |
| **Authentication** | Supabase Auth (JWT + HttpOnly cookies via SSR helper) | Existing Resource |
| **File Storage** | Supabase Storage (`thrive-assets` bucket) | Existing Resource (Quota-Dependent) |
| **Email Integrations** | Google OAuth 2.0 + Gmail API; Microsoft OAuth 2.0 + Graph API | Free Official APIs (Quota-Limited) |
| **Messaging** | Telegram Bot API + Telegram Mini App; WhatsApp `wa.me` links | Free Official APIs / Links |
| **Charts / Analytics** | Lightweight open-source charting (e.g., Recharts / Tremor) | Free / Open-Source |
| **Testing (Future Impl.)** | Playwright / Vitest / k6 (for 1,000-user load testing) | Free / Open-Source |

---

## 5. High-Level System Architecture

THRIVE follows a **layered, modular monolith** architecture with strict security boundaries:

1. **Presentation Layer:** Responsive Next.js React UI with permission-aware navigation, dashboards, Kanban/list pipelines, HTML/CSS Creative Studio, and sandboxed Landing Page previewer.
2. **Application & API (BFF) Layer:** Next.js Route Handlers validating inputs (Zod), enforcing RBAC, orchestrating workflows, and mediating all external API calls.
3. **Authentication & Authorisation Layer:** Supabase Auth verifies identity; server-side middleware and RBAC policies verify role, ownership, team, and division scope.
4. **Business Logic Layer:** Domain services for Marketing, CRM deduplication, Training BD, Project BD, Sales conversion, Follow-ups, and Revenue calculation.
5. **Database Layer:** Dedicated `thrive` schema in existing Supabase PostgreSQL with RLS policies, indexes, and audit logging—isolated from `UCT`.
6. **Storage Layer:** Private/signed-URL Supabase Storage bucket for KVJ brand assets and user-uploaded creative images.
7. **Integration Layer:** User-scoped OAuth 2.0 clients for Gmail and Outlook, Telegram Bot webhook handler, and disabled stubs for future Ad APIs.
8. **Background Processing Layer:** DB-backed job queue (`thrive` job table) processed by scheduled Edge Function / cron triggers for throttled email sending, sync, and reminders.
9. **Reporting & Analytics Layer:** Parameterised analytical queries/views computing pipeline, conversion, and revenue metrics with data-completeness checks.
10. **Monitoring & Audit Layer:** Structured application/API error logs, integration logs, and immutable security audit logs.

---

## 6. Frontend Architecture

- **Application Layout:** Persistent collapsible sidebar (desktop) / bottom-or-drawer navigation (mobile), top utility bar (global search, quick-create `+`, due follow-up bell, user profile), and main workspace canvas.
- **Navigation Architecture:** Module-grouped navigation reflecting KVJ Analytics' workflows:
  - *Overview:* Executive / Role Dashboard
  - *Growth:* Campaigns, Landing Pages, Creative Studio, Ad/Social Tracker
  - *CRM:* Organisations, Contacts, Leads & Enquiries
  - *Business Development:* Training BD, Project & Consulting BD, Unified Sales Pipeline
  - *Engagement:* Email Workspace, Follow-ups & Activities, Telegram Settings
  - *Insights & Admin:* Revenue & Analytics, User/Role/System Settings (Admin only)
- **Dashboard Architecture:** Role-adaptive widgets (e.g., CEO sees Division Revenue & Pipeline Health; Training BD sees Training Pipeline & Overdue Follow-ups; Marketing sees Campaign Leads & Landing Page Conversions).
- **Module-Based Routing:** Clean route segments (`/dashboard`, `/crm/organisations`, `/crm/contacts`, `/leads`, `/training-bd`, `/project-bd`, `/pipeline`, `/campaigns`, `/landing-pages`, `/creatives`, `/emails`, `/activities`, `/analytics`, `/admin`).
- **Reusable Component Strategy:** Shared data tables (server-side pagination/sorting/filtering), Kanban pipeline board, activity timeline, slide-over detail drawers, confirmation modals, and standardised form controls.
- **Forms & Validation:** React Hook Form + shared Zod schemas for immediate client feedback and identical server-side enforcement.
- **State Management:** Server state via lightweight fetch/cache (e.g., TanStack Query or Next.js Server Components + SWR); minimal local UI state.
- **Loading & Error States:** Skeleton loaders per widget/table, explicit empty states with primary CTAs, and non-blocking toast notifications with correlation IDs on errors.
- **Responsive Design & Accessibility:** Mobile-first Tailwind breakpoints, keyboard-accessible menus/dialogs, focus management, and WCAG AA contrast.
- **Theme & Brand Implementation:** Styled around KVJ Analytics' official logo (placed in project assets when supplied) with clean SaaS neutral surfaces and configurable brand tokens.
- **Permission-Based UI Visibility:** Navigation items, action buttons (Create, Edit, Delete, Export, Admin), and financial fields are conditionally rendered from the user's resolved permission set—while **never** relying on UI hiding for security.

---

## 7. Backend Architecture

- **API Architecture:** RESTful JSON Route Handlers under `/api/thrive/...` (or Server Actions for internal mutations) with consistent response envelopes `{ data, error, meta }`.
- **Request Validation:** Every endpoint validates payload, query params, and path params with Zod before touching business logic.
- **Business Rule & Ownership Enforcement:** Server handlers load the authenticated user's role, division, and team memberships, then enforce mandatory/configurable rules (e.g., `Closed Lost` requires Lost Reason; `Qualified` required before conversion).
- **Secure File Operations:** Backend validates MIME type, file extension, and size before issuing signed upload URLs or storing assets in Supabase Storage.
- **Email & Telegram Processing:** Dedicated endpoints handle OAuth callbacks, manual/scheduled email dispatch, and Telegram webhook verification (secret token header check).
- **Landing-Page Form Ingestion:** Public `POST /api/public/forms/[pageSlug]` endpoint with origin/honeypot/rate-limit checks, field mapping, deduplication, and audit logging.
- **Reporting Queries:** Read-only aggregated queries enforcing role-based division scoping and currency formatting.
- **Background Jobs, Retries & Idempotency:** Jobs carry an `idempotency_key` (e.g., `campaign_id + recipient_id`), `attempt_count`, `max_attempts`, and `next_retry_at` with exponential backoff for transient 429/5xx provider errors.

---

## 8. Database Architecture

> **Strict Rule:** All THRIVE tables, views, enums, and functions must live in the **`thrive`** PostgreSQL schema. The existing **`UCT`** schema must **never** be read, altered, or exposed to THRIVE.

### 8.1 Schema-Level & Privilege Isolation
1. **Dedicated `thrive` Schema:** All THRIVE entities (`users`, `roles`, `permissions`, `organisations`, `departments`, `contacts`, `leads`, `lead_sources`, `campaigns`, `opportunities`, `proposals`, `activities`, `follow_ups`, `email_accounts`, `email_records`, `email_templates`, `landing_pages`, `landing_page_versions`, `form_submissions`, `creative_assets`, `telegram_records`, `ad_campaign_records`, `revenue_records`, `audit_logs`, `background_jobs`) reside exclusively in `thrive`.
2. **PostgreSQL Privilege Separation:** THRIVE database roles/clients are granted `USAGE` and object privileges **only** on `thrive` (and `auth` read references where needed)—with **zero** grants on `UCT`.
3. **Supabase API Exposure Control:** PostgREST/Supabase API exposed schemas must be explicitly configured so THRIVE clients only query `thrive`, and `service_role` keys are **never** exposed to browsers or landing pages.
4. **Version-Controlled Migrations:** All future `thrive` schema changes will use tracked migration files scoped to `thrive.*`.

### 8.2 RLS, Ownership, Indexing & Operations
- **Row Level Security (RLS):** Enabled on every `thrive` table. Policies evaluate `auth.uid()`, user role, `owner_id`, `team_id`, and `division` (`Training BD` vs. `Project BD`).
- **Private Mailbox RLS:** `email_accounts` (OAuth tokens) and private `email_records` restrict `SELECT` strictly to `owner_user_id = auth.uid()`, preventing even Super Admins from reading another user's private mailbox.
- **Indexing & Pagination:** Composite indexes planned for high-volume patterns: `(owner_id, status)`, `(division, stage)`, `(email)`, `(phone)`, `(campaign_id, created_at)`, and `(due_at, status)` for overdue follow-ups. All list endpoints use cursor or limit/offset pagination with max page-size caps.
- **Connection Management:** Use Supabase's built-in connection pooler (PgBouncer/Supavisor) for serverless/BFF queries to support concurrency without exhausting PostgreSQL connections.
- **Backup & Recovery:** Rely on existing Supabase automated backups; document exact retention/PITR capabilities during Prompt 04 inspection.

---

## 9. Authentication and Authorisation

- **Multi-User Day One:** Supabase Auth handles registration/invitation, login, logout, password reset, and JWT session refresh.
- **Initial Super Admin:** Email is supplied at deployment/seed time via environment/config—**never** hardcoded or invented in code or docs.
- **Account Deactivation:** Deactivating a user in `thrive` immediately revokes active sessions/API access and blocks login while preserving historical ownership/audit records (allowing reassignment).
- **RBAC + Scope Enforcement:**
  - *Role Level:* Super Admin, CEO/Management, Marketing, Sales, Training BD, Project BD.
  - *Record Scope:* `All`, `Division`, `Team`, or `Own`.
- **Admin vs. Private Mailbox Separation:** Super Admin can manage users, roles, system flags, and view integration health/metadata (e.g., "Connected / Error"), **never** another user's private email body or OAuth tokens.

---

## 10. Gmail and Outlook Integration Architecture

- **Official Protocols Only:** Google OAuth 2.0 + Gmail API; Microsoft OAuth 2.0 + Microsoft Graph API. Raw passwords are **never** requested or stored.
- **User-Specific Connections & Token Security:** Each user connects their own account. Access and refresh tokens are encrypted at rest (server-side AES-256-GCM using a server-only encryption key) and stored in `thrive` with strict owner-only access.
- **Minimal Scopes:** Request only required mail send/read-metadata scopes (e.g., `gmail.send`, `gmail.readonly` or `Mail.Send`, `Mail.Read` as needed for CRM thread matching).
- **Token Refresh & Revocation:** Backend automatically refreshes expired access tokens using the encrypted refresh token; users can disconnect/revoke at any time, which purges stored tokens.
- **CRM Communication History:** Emails sent from THRIVE are logged immediately to the linked Contact/Lead/Opportunity timeline. Inbound sync (where enabled) matches only against known CRM contact emails.
- **Quotas & Rate Limiting:** Respect Gmail/Outlook daily send limits (~100–500/day depending on account tier) with per-account daily counters, pacing delays, and clear error surfacing on `429`/`403`.

---

## 11. Landing Page Architecture

User-created HTML/CSS/JavaScript is **untrusted content** and must never compromise THRIVE's core application or database.

- **Editing & Versioning:** Users paste or edit HTML/CSS/JS in THRIVE; each save creates a versioned record (`Draft`, `Published`, `Unpublished`) with rollback support.
- **Sandboxed Preview:** In-app Desktop and Mobile previews render inside a strict `<iframe sandbox="allow-scripts">` (explicitly **omitting** `allow-same-origin` and `allow-top-navigation`) so previewed scripts cannot read parent cookies, localStorage, or DOM.
- **Isolated Published Hosting:**
  - *Preferred:* Serve published pages from a **separate origin / subdomain** (e.g., `pages.<domain>`) with no shared auth cookies, strict Content Security Policy (CSP), and zero Supabase/API keys.
  - *Fallback (if existing hosting lacks wildcard/subdomain):* Serve via an isolated static/sandboxed route with strict CSP and origin isolation—**to be verified against existing hosting capabilities in Prompt 04**.
- **Secure Form Submission Flow:**
  - Landing page forms `POST` to a dedicated public backend endpoint (`/api/public/forms/[slug]`).
  - Backend validates mapped fields, checks honeypot/rate-limit/turnstile-free spam rules, deduplicates against existing Contacts/Leads, records `FormSubmission` audit data, and creates the CRM Lead.
  - Public landing-page JS **never** connects directly to Supabase or holds any database/service-role credentials.

---

## 12. Email and Background Processing

To maintain **zero additional cost**, THRIVE avoids paid external queue services (e.g., dedicated Redis/SQS clusters) in v1:

- **DB-Backed Job Queue:** Asynchronous tasks (throttled campaign emails, scheduled follow-up digests, inbox sync) are enqueued in a `thrive` job table with `status`, `priority`, `idempotency_key`, `attempts`, and `scheduled_for`.
- **Execution Mechanism:** Triggered by existing free cron capabilities (Supabase `pg_cron` if enabled on the existing plan, or hosting/free external cron hitting a secret-protected BFF/Edge Function endpoint) at safe intervals (e.g., every 1–5 minutes).
- **Throttling & Retries:** Workers process small batches per run, enforce per-account email rate limits, retry transient failures with exponential backoff, and move permanently failed jobs to a `failed` state with error logs for user/admin review.
- **Limitation:** Not suitable for high-frequency sub-second job dispatch or massive bulk blasts—consistent with Gmail/Outlook free account limits.

---

## 13. Telegram and WhatsApp Architecture

### 13.1 Telegram (Zero-Cost Official API)
- **Telegram Bot API:** Free official webhook (`POST /api/webhooks/telegram`) verified via `X-Telegram-Bot-Api-Secret-Token`. Supports instant lead alerts, overdue follow-up reminders, and quick status updates.
- **User Association:** Users link their Telegram account via a one-time verification token generated inside THRIVE.
- **Telegram Mini App:** Lightweight responsive web view served from THRIVE, authenticating the Telegram user via `initData` HMAC-SHA256 verification on the backend.
- **Rate Limits:** Outbound bot messages are queued/paced to respect Telegram's official rate limits (~30 msgs/sec global, 1 msg/sec per chat). No unofficial user-account automation.

### 13.2 WhatsApp (Zero-Cost Links Only in v1)
- **Click-to-Chat & Share Links:** Generate `https://wa.me/<number>?text=<encoded_template>` links from Contact/Lead/Opportunity views for one-click manual outreach.
- **Future Option:** Official WhatsApp Business API (WABA) remains **deferred/disabled** due to per-conversation charges. Unofficial WhatsApp Web automation is strictly prohibited.

---

## 14. Creative Studio and Storage

- **HTML/CSS/SVG Editor:** In-app visual/code editor allowing Marketing users to customise reusable KVJ-branded templates (editable text layers, colours, layout) and export HTML snippets or client-side rendered PNG/PDF snapshots—zero server-side rendering cost.
- **Asset & Brand Library:** Official KVJ Analytics logo + user-uploaded images stored in a dedicated Supabase Storage bucket (`thrive-assets`).
- **Upload Controls:** Server-side validation of allowed MIME types (`image/png`, `image/jpeg`, `image/webp`, `image/svg+xml` sanitised), max file size (e.g., 2–5 MB), and total quota monitoring.
- **Paid AI Image Generation:** Explicitly **disabled** in v1.

---

## 15. Advertising Integration Readiness

- **v1 Scope:** Manual channel tracking, social campaign planning, UTM link builder, manual budget/spend logging, and lead attribution—zero paid APIs.
- **Future Readiness (Disabled):** Clean integration interface stubs for **Meta Marketing API**, **Google Ads API**, and **LinkedIn Marketing API**.
- **Future Requirements Documented:** Will require verified business accounts, OAuth app reviews, strict token encryption, ad-account spend governance, and explicit Admin approval before activation.

---

## 16. Security Architecture

| Security Control | Implementation Strategy |
| :--- | :--- |
| **Authentication & Sessions** | Supabase Auth with HttpOnly, Secure, SameSite cookies via SSR; automatic token rotation. |
| **Authorisation & RLS** | Dual enforcement: server-side RBAC middleware + PostgreSQL RLS in `thrive` schema. |
| **Database Isolation** | Separate `thrive` schema; zero grants on `UCT`; `service_role` key strictly server-only. |
| **OAuth & Token Encryption** | Server-side AES-256-GCM encryption for Gmail/Outlook refresh tokens; never sent to client. |
| **Secrets Management** | Environment variables on server/hosting only; never in frontend bundles, repos, or docs. |
| **XSS & Untrusted HTML** | React auto-escaping; DOMPurify for any rendered HTML snippets; `<iframe sandbox>` & separate origin for landing pages. |
| **CSP & CSRF** | Strict Content Security Policy headers; SameSite cookies + origin checks on state-changing requests. |
| **SQL Injection** | Parameterised queries / ORM / Supabase query builder only; zero raw string concatenation. |
| **File Upload Security** | MIME/extension allowlist, size caps, SVG sanitisation, and private/signed storage access. |
| **Public Form & API Rate Limiting** | IP/slug rate limiting, honeypot fields, and server-side Zod validation on public form endpoints. |
| **Audit Logging** | Append-only `thrive.audit_logs` capturing actor, action, target entity, timestamp, and metadata. |

---

## 17. Performance and Scalability

- **1,000 Concurrent Simulated Users Target:** Treated strictly as a **load-testing benchmark** (using k6 or similar open-source tool post-MVP), **not** a guaranteed capacity claim on unverified free-tier infrastructure.
- **Optimisations Built In:**
  - Server-side pagination and selective column projection on all CRM/Lead/Pipeline tables.
  - Composite B-tree indexes on filter/sort columns (`owner_id`, `division`, `stage`, `due_at`, `email`).
  - Supabase connection pooling (Supavisor/PgBouncer) to prevent connection exhaustion.
  - HTTP/CDN caching for static assets and published landing pages; short-TTL caching for dashboard aggregates.
  - Async background processing for email sends and syncs.
- **Infrastructure Limits to Inspect in Prompt 04:** Existing Supabase plan tier, max concurrent connections, storage quota, bandwidth cap, Edge Function invocations, and hosting CPU/memory/request limits.

---

## 18. Monitoring and Reliability

- **Structured Logging:** JSON logs for API errors, auth events, OAuth/Telegram integration failures, and background job outcomes (using existing hosting logs + `thrive` error/job tables).
- **Database & Quota Monitoring:** Periodic Admin dashboard checks of Supabase DB size, storage usage, and daily email send counts against provider limits.
- **Alerting (Zero-Cost):** Critical job failures or quota thresholds (>80%) trigger an alert to the Super Admin via in-app banner or Telegram Bot.
- **Backup & Recovery:** Automated Supabase daily backups; documented restoration runbook once plan tier is verified in Prompt 04.

---

## 19. Cost and Technology Selection Matrix

| Layer | Recommended Technology | Purpose | Existing Resource Reuse | Initial Additional Cost | Limitations | Alternative |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Frontend & BFF** | Next.js + React + TS + Tailwind | UI, dashboards, SSR, API routes | Existing hosting | **Existing resource** / **Free/open-source** | Hosting memory/execution limits | Vite + separate Node API |
| **Database** | Supabase PostgreSQL (`thrive` schema) | Relational CRM & BD data + RLS | Existing Supabase project | **Existing resource** | Free/existing tier storage & connection caps | Separate PostgreSQL host |
| **Authentication** | Supabase Auth | Multi-user login, JWT, password reset | Existing Supabase project | **Existing resource** | Plan MAU & auth email rate limits | Auth0 / Clerk (paid tiers) |
| **File Storage** | Supabase Storage (`thrive-assets`) | Brand assets & uploaded images | Existing Supabase project | **Free-tier dependent** | Storage GB & egress bandwidth caps | Cloudflare R2 / S3 |
| **Email (1:1 & Sync)** | Google Gmail API & MS Graph API | User-owned email send/log | Existing Gmail/Outlook | **Free-tier dependent** | Daily send caps (~100–500/day) | SendGrid / Resend (paid) |
| **Background Jobs** | DB Job Table + Cron / Edge Functions | Throttled campaigns & reminders | Existing Supabase/hosting | **Free-tier dependent** | Not for sub-second high-volume queues | Upstash QStash / BullMQ+Redis |
| **Messaging** | Telegram Bot API & Mini App | Alerts & mobile BD actions | Free official API | **Free/open-source** | Telegram rate limits (~30 msg/s) | Paid SMS / Push service |
| **WhatsApp** | Click-to-chat (`wa.me`) links | Manual prospect outreach | None required | **Free/open-source** | No automated delivery/read receipts | WhatsApp Business API |
| **Creative Editor** | In-app HTML/CSS/SVG editor | Posters & banners | Existing hosting | **Free/open-source** | Manual/template-based (no AI gen) | Paid AI image APIs |
| **Paid Ads / AI / WABA** | Meta/Google/LinkedIn APIs, AI Gen, WABA | Automated ads, AI images, WA bot | None | **Deferred** (**Potentially chargeable**) | Disabled until Admin approves | N/A |

---

## 20. Architecture Decision Records (ADRs)

- **ADR-001 (Frontend Framework):** *Problem:* Need responsive SaaS UI + secure server endpoints at zero extra cost. *Options:* Vite SPA vs. Next.js App Router. *Decision:* **Next.js (App Router) + React + TypeScript + Tailwind**. *Reasoning:* Built-in BFF Route Handlers eliminate a separate backend server. *Trade-offs:* Server/Client component boundary discipline required. *Cost:* Existing hosting. *Security:* Keeps OAuth secrets server-side. *Reconsider:* If traffic demands dedicated microservices.
- **ADR-002 (Backend Architecture):** *Problem:* Where to run business logic, OAuth, and webhooks without paid servers. *Options:* Separate Express/NestJS server vs. Next.js BFF + Supabase Edge Functions. *Decision:* **Next.js BFF + Supabase Edge Functions**. *Reasoning:* Zero extra hosting cost, unified TypeScript codebase. *Trade-offs:* Serverless timeout limits on long jobs. *Cost:* Existing resources. *Security:* Centralised Zod + RBAC checks. *Reconsider:* If heavy compute/long-running workers outgrow serverless.
- **ADR-003 (Database Schema Isolation):** *Problem:* Share existing Supabase without affecting `UCT`. *Options:* New Supabase project vs. `thrive` schema in existing project. *Decision:* **Dedicated `thrive` schema**. *Reasoning:* Zero additional cost while preserving logical and privilege isolation. *Trade-offs:* Shared DB resource pool with `UCT`. *Cost:* Existing resource. *Security:* Explicit PostgreSQL grants + RLS; zero `UCT` access. *Reconsider:* If `UCT` + `THRIVE` combined load exceeds plan limits.
- **ADR-004 (Authentication):** *Problem:* Secure multi-user auth from day one. *Options:* Custom JWT auth vs. Supabase Auth. *Decision:* **Supabase Auth**. *Reasoning:* Native integration with PostgreSQL RLS (`auth.uid()`). *Trade-offs:* Tied to Supabase Auth quotas. *Cost:* Existing resource. *Security:* Industry-standard JWT/password flows; no hardcoded Admin email. *Reconsider:* If enterprise SSO (SAML) becomes mandatory.
- **ADR-005 (Email Integrations):** *Problem:* Send/log emails without paid email SaaS. *Options:* Paid SMTP/SendGrid vs. User-owned Gmail/Outlook OAuth. *Decision:* **Google & Microsoft OAuth 2.0 APIs**. *Reasoning:* Zero cost, high deliverability from real user mailboxes. *Trade-offs:* Strict daily send limits. *Cost:* Free official APIs. *Security:* Encrypted per-user tokens; Super Admin cannot read private mailboxes. *Reconsider:* If high-volume marketing blasts require dedicated ESP.
- **ADR-006 (Landing-Page Hosting):** *Problem:* Host user-created HTML/CSS/JS safely at zero cost. *Options:* Render inline in main app vs. Sandboxed iframe + separate origin/CSP. *Decision:* **Sandboxed preview + separate-origin/CSP-isolated serving**. *Reasoning:* Prevents XSS from stealing THRIVE sessions/data. *Trade-offs:* Requires subdomain/origin config verification. *Cost:* Existing hosting. *Security:* High isolation against untrusted JS. *Reconsider:* If dedicated static CDN (e.g., Cloudflare Pages) is preferred.
- **ADR-007 (Background Processing):** *Problem:* Run throttled campaigns and reminders without paid queues. *Options:* Paid Redis/BullMQ vs. DB-backed job table + cron/Edge Functions. *Decision:* **DB-backed job table + cron**. *Reasoning:* Zero extra infrastructure, transactional consistency. *Trade-offs:* Polling interval latency (1–5 mins). *Cost:* Existing DB. *Security:* Secret-protected worker endpoints + idempotency. *Reconsider:* At high scale (>10k jobs/hour).
- **ADR-008 (File Storage):** *Problem:* Store KVJ logo and creative images. *Options:* DB bytea vs. Supabase Storage (`thrive-assets`). *Decision:* **Supabase Storage**. *Reasoning:* Purpose-built for media, avoids bloating PostgreSQL. *Trade-offs:* Subject to Supabase storage/egress quotas. *Cost:* Free-tier dependent. *Security:* MIME/size validation + signed URLs. *Reconsider:* If storage quota is exceeded (move to R2/S3).
- **ADR-009 (Multi-User Permissions):** *Problem:* Support 6 roles + division isolation + mailbox privacy. *Options:* App-only checks vs. Dual BFF RBAC + PostgreSQL RLS. *Decision:* **Dual BFF RBAC + RLS**. *Reasoning:* Defence-in-depth; prevents bypasses. *Trade-offs:* Policy maintenance across both layers. *Cost:* None. *Security:* High. *Reconsider:* N/A (core security standard).
- **ADR-010 (Zero-Cost-First Strategy):** *Problem:* Prevent accidental cloud bills. *Options:* Enable paid tiers early vs. Feature-flag gating with Admin approval. *Decision:* **Strict zero-cost v1 with disabled paid stubs**. *Reasoning:* Aligns with business objective until revenue justifies upgrades. *Trade-offs:* Manual limits on bulk email/ads/AI. *Cost:* Zero additional cost. *Security:* Prevents unauthorised API spend. *Reconsider:* Upon explicit Admin approval post-revenue.

---

## 21. Architecture Diagrams

### 21.1 High-Level System Architecture
```mermaid
flowchart TD
    Users["Users (Desktop / Mobile / Telegram Mini App)"] --> NextUI["Next.js Frontend (React + Tailwind)"]
    Visitors["Public Visitors"] --> LPOrigin["Isolated Landing Page Origin (HTML/CSS/JS)"]
    LPOrigin -->|"POST Form Submission"| NextAPI["Next.js BFF API Layer (Zod + RBAC + Rate Limit)"]
    NextUI -->|"Authenticated Requests"| NextAPI
    NextAPI --> SupaAuth["Supabase Auth"]
    NextAPI --> ThriveDB["Supabase PostgreSQL (thrive schema + RLS)"]
    NextAPI --> SupaStorage["Supabase Storage (thrive-assets)"]
    NextAPI --> GmailMS["Gmail API & Microsoft Graph (User OAuth)"]
    NextAPI --> TelegramAPI["Telegram Bot API"]
    Cron["Free Cron / Edge Trigger"] --> Worker["Background Job Processor"]
    Worker --> ThriveDB
    Worker --> GmailMS
    Worker --> TelegramAPI
```

### 21.2 Frontend-to-Backend Request Flow
```mermaid
sequenceDiagram
    participant UI as Next.js Client UI
    participant BFF as Next.js BFF API
    participant Auth as Supabase Auth
    participant DB as PostgreSQL (thrive + RLS)

    UI->>BFF: HTTP Request + Session Cookie
    BFF->>Auth: Verify JWT / Session
    Auth-->>BFF: User Identity (uid)
    BFF->>BFF: Validate Payload (Zod) & Check RBAC Role/Scope
    BFF->>DB: Parameterised Query (user JWT context)
    DB->>DB: Enforce RLS Policies (thrive schema)
    DB-->>BFF: Scoped Result / Error
    BFF-->>UI: Standardised JSON Response
```

### 21.3 Authentication and Authorisation Flow
```mermaid
flowchart LR
    Login["User Login"] --> SupaAuth["Supabase Auth Verification"]
    SupaAuth -->|"Valid & Active"| LoadRole["Load thrive Role, Division & Team"]
    SupaAuth -->|"Deactivated / Invalid"| Deny["Deny Access + Audit Log"]
    LoadRole --> CheckScope{"Check Module & Ownership Scope"}
    CheckScope -->|"Authorised"| Allow["Grant Access"]
    CheckScope -->|"Private Mailbox of Another User"| Block["Block (Even for Super Admin)"]
    CheckScope -->|"Out of Scope"| Forbid["403 Forbidden + Audit Log"]
```

### 21.4 Gmail / Outlook Integration Flow
```mermaid
sequenceDiagram
    participant U as Authenticated User
    participant BFF as Next.js BFF
    participant OAuth as Google / Microsoft OAuth
    participant DB as thrive.email_accounts (RLS: Owner Only)

    U->>BFF: Initiate Connect Gmail/Outlook
    BFF-->>U: Redirect to Provider OAuth Consent
    U->>OAuth: Grant Mail Scopes
    OAuth-->>BFF: Auth Code
    BFF->>OAuth: Exchange for Access & Refresh Tokens
    BFF->>DB: Store AES-256-GCM Encrypted Tokens (owner_user_id)
    U->>BFF: Send CRM Email
    BFF->>DB: Decrypt User Token (Owner Only) & Check Daily Quota
    BFF->>OAuth: Send via Gmail / Graph API
    BFF->>DB: Log Email Metadata to CRM Timeline
```

### 21.5 Landing-Page Publishing and Form Submission Flow
```mermaid
flowchart TD
    Mktg["Marketing User"] -->|"Paste/Edit HTML/CSS/JS"| Draft["Save Draft & Version in thrive"]
    Draft -->|"Preview"| Sandbox["Iframe Sandbox (No same-origin)"]
    Draft -->|"Publish"| IsolatedHost["Serve on Isolated Origin + Strict CSP (No DB Keys)"]
    Visitor["Public Visitor"] -->|"Submits Enquiry Form"| PublicAPI["POST /api/public/forms/:slug"]
    PublicAPI -->|"Validate + Rate Limit + Anti-Spam"| Dedup{"Duplicate Email/Phone?"}
    Dedup -->|"Yes"| LinkLead["Link / Update Existing Contact & Create Lead"]
    Dedup -->|"No"| NewLead["Create Contact, Organisation & Lead"]
    LinkLead --> Notify["Notify Assigned Owner (In-App / Telegram)"]
    NewLead --> Notify
```

### 21.6 Background Job Processing Flow
```mermaid
flowchart LR
    Enqueue["Action Enqueues Job (Idempotency Key)"] --> JobTable["thrive.background_jobs (Pending)"]
    Cron["Scheduled Cron / Edge Trigger"] --> Fetch["Fetch Due Batch (SKIP LOCKED)"]
    Fetch --> Exec["Execute (Email Send / Sync / Reminder)"]
    Exec -->|"Success"| Done["Mark Completed"]
    Exec -->|"Transient Error / 429"| Retry{"Attempts < Max?"}
    Retry -->|"Yes"| Backoff["Schedule Exponential Backoff"]
    Retry -->|"No"| Fail["Mark Failed + Alert Admin/User"]
```

### 21.7 THRIVE and UCT Database Isolation
```mermaid
flowchart TB
    subgraph Supabase["Existing Supabase PostgreSQL Instance"]
        subgraph UCTSchema["UCT Schema (Existing - Untouched)"]
            UCTTables["UCT Tables & Data"]
        end
        subgraph ThriveSchema["thrive Schema (New - Isolated)"]
            ThriveTables["THRIVE Tables + RLS + Indexes"]
        end
    end
    UCTApp["Existing UCT Application"] -->|"UCT Role / Grants"| UCTSchema
    ThriveApp["THRIVE Application (BFF + RLS)"] -->|"thrive Role (Zero UCT Grants)"| ThriveSchema
```

---

## 22. Dependencies and Risks

| Dependency / Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| **Unverified Supabase & Hosting Quotas** | Connection limits, DB storage, or serverless timeouts could constrain MVP or load testing. | Inspect exact plan tiers, quotas, and pooling config in Prompt 04 before implementation. |
| **Isolated Subdomain Availability** | If existing hosting cannot serve a separate origin for landing pages, XSS isolation is harder. | Verify subdomain/DNS/edge-routing options in Prompt 04; enforce strict `<iframe sandbox>` + CSP. |
| **Gmail / Outlook OAuth App Verification** | Google/Microsoft may require app verification for external/production mail scopes. | Test with internal workspace/test users first; plan OAuth verification timeline early. |
| **Shared DB Resource Contention with `UCT`** | Heavy THRIVE analytics or bulk jobs could impact `UCT` performance. | Use pagination, indexes, small job batches, and connection pooling. |

---

## 23. Assumptions and Unresolved Questions

### 23.1 Key Assumptions
1. The existing Supabase project supports creating a custom `thrive` schema, RLS, and Edge Functions without upgrading plans.
2. Existing web hosting supports Next.js (Node/SSR or serverless) and environment variables for server-side secrets.
3. Google Cloud and Microsoft Entra/Azure free developer app registrations can be created for OAuth 2.0 without paid licences.

### 23.2 Unresolved Questions (To Inspect & Confirm in Prompt 04)
1. **Existing Supabase Plan & Limits:** What is the current Supabase tier, PostgreSQL version, storage quota, Edge Function quota, and `pg_cron` availability?
2. **Existing Hosting Platform:** Which hosting provider/runtime is currently used, and does it support Next.js SSR + a separate subdomain for published landing pages?
3. **Google / Microsoft Workspace Setup:** Does KVJ Analytics use Google Workspace, Microsoft 365, or personal Gmail/Outlook accounts for team emails?
4. **Initial Super Admin Email & Brand Assets:** When will the owner provide the Super Admin email and official KVJ Analytics logo file?

---

## 24. Final Architecture Recommendation

Adopt **Next.js (App Router) + React + TypeScript + Tailwind CSS** paired with the existing **Supabase PostgreSQL (`thrive` schema with RLS), Supabase Auth, and Supabase Storage**, augmented by **user-scoped Gmail/Outlook OAuth 2.0**, **free Telegram Bot API / Mini App**, **WhatsApp click-to-chat links**, and a **DB-backed background job queue**.

This architecture satisfies all functional and security requirements from Prompts 01 and 02, strictly isolates `thrive` from `UCT`, protects user mailbox privacy and landing-page security, and achieves **zero additional operating cost** for v1.

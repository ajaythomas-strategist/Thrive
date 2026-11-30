# THRIVE — Master Implementation Plan & Readiness Assessment

**Document Status:** Final Implementation Plan (Prompt 26)  
**Product:** THRIVE by KVJ Analytics  
**Scope:** Milestone Roadmap (M0–M8), Approval Gates, and Final Readiness Assessment *(Planning estimates only — not fixed commitments; zero code/SQL executed yet).*  
**Reference:** [26-final-product-specification.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/26-final-product-specification.md)

---

## 1. Milestone-Based Implementation Roadmap

> **Note:** Effort estimates below are **planning estimates in developer-days** for a single full-stack developer / AI-assisted build, not fixed contractual commitments. Milestones 4–7 contain parallelisable tracks once M1–M3 are verified.

### Milestone 0 — Owner Infrastructure & Environment Setup *(Owner-Gated)*
- **Objective:** Verify and provision the independent Central Supabase project, hosting, domain/subdomain, encrypted backup destination, and core environment structure.
- **Included:** Independent Supabase project availability & owner-approved provisioning (`thrive`, `task_management`, `shared` schemas; zero `UCT`; if no Supabase slot exists, any alternative PostgreSQL host requires a separate owner-approved architecture review), Hosting platform selection & capability verification, Primary domain & isolated landing-page subdomain planning, Encrypted non-Git backup destination selection & verification, Environment variable structure & secure config planning, Initial Super Admin email, and Official KVJ Analytics logo availability. *(Google/Microsoft OAuth apps and Telegram `@BotFather` token setup are M5 prerequisites, not M0.)*
- **Dependencies:** Owner Decision Register (`OD-01` to `OD-05`).
- **Estimated Effort:** 1–2 days (planning estimate only).
- **Acceptance & Completion:** M0 completion evidence reviewed; Gate 4 owner approval granted before starting M1.

### Milestone 1 — Core Foundation, Auth & RBAC
- **Objective:** Establish the Next.js App Router shell, `thrive` schema, Supabase Auth, RBAC, RLS, and audit logging.
- **Included:** `thrive` core tables (`users`, `roles`, `permissions`, `audit_logs`), invitation-only onboarding, one-time Super Admin bootstrap, active-user check in BFF & RLS, Role × Module RBAC middleware, responsive app shell with KVJ branding.
- **Dependencies:** M0.
- **Estimated Effort:** 4–6 developer-days.
- **Testing & Acceptance:** Unit/integration tests for all 7 Prompt 25 security scenarios (`AC-AUTH-01`, `AC-RBAC-01..03`).

### Milestone 2 — CRM Foundation (Organisations, Departments, Contacts, Leads)
- **Objective:** Build the deduplicated CRM master data and Lead intake/qualification/routing engine.
- **Included:** Organisations, optional Departments, Contacts (standalone-capable), exact/fuzzy duplicate detection & manual merge, Leads, Lead Sources, `Own Only` visibility, Unassigned Queue, 7-day stale indicator, server-side search & pagination.
- **Dependencies:** M1.
- **Estimated Effort:** 5–7 developer-days.
- **Testing & Acceptance:** Duplicate block/warn tests, IDOR tests, Lead lifecycle & attribution preservation tests.

### Milestone 3 — Shared Commercial Engine (Opportunities, Proposals, Activities, Follow-ups)
- **Objective:** Deliver the unified Sales pipeline, immutable proposals, commercial approvals, and shared Activity/Follow-up engine.
- **Included:** `thrive.opportunities` (9 stages, Kanban & List), `opportunity_stage_history`, `proposals` & immutable `proposal_versions` (PDF upload), `commercial_approvals`, `activities`, `follow_ups` (overdue calc + reschedule history), in-app notifications.
- **Dependencies:** M2.
- **Estimated Effort:** 6–8 developer-days.
- **Testing & Acceptance:** Won/Lost validation tests, self-approval block test, overdue/reschedule history tests.

### Milestone 4 — Training BD & Project BD Divisions
- **Objective:** Implement division-specific catalogues, discovery extensions, and strict Training BD vs. Project BD isolation.
- **Included:** `training_programmes`, `training_opportunity_details`, `training_proposal_details`, `project_categories`, `project_services`, `project_opportunity_details`, `project_proposal_details`, `project_opportunity_partners`, division dashboards.
- **Dependencies:** M3.
- **Estimated Effort:** 4–6 developer-days.
- **Testing & Acceptance:** Cross-division isolation tests (`AC-TBD-05`, `AC-PBD-06`), catalogue linking tests.

### Milestone 5 — Marketing, 1:1 Email, Unified Inbox, Email Designer, WhatsApp & Telegram Bot
- **Objective:** Launch multi-channel marketing orchestration and zero-cost communications.
- **Included:** Marketing Campaigns & UTMs, Google/Microsoft OAuth app config (`OD-06`) & Gmail/Outlook OAuth (AES-256-GCM tokens, 50/day cap), Unified Inbox & auto-linked CRM Comms History, HTML Email Designer (MJML + CodeMirror 6 + sanitiser), Email Campaign prep + Consent/Suppression engine (bulk send disabled until ESP approved), WhatsApp `wa.me` templates & logging, Telegram `@BotFather` token setup (`OD-07`), Bot linking & personal alerts.
- **Dependencies:** M2, M3, and M5 Owner Decisions (`OD-06`, `OD-07`).
- **Estimated Effort:** 10–14 developer-days.
- **Testing & Acceptance:** Mailbox privacy tests (Super Admin blocked), HTML XSS sanitisation tests, consent/suppression enforcement, Telegram token-link tests.

### Milestone 6 — Poster Studio & Landing Page Builder / Publishing
- **Objective:** Deliver self-hosted creative production and sandboxed public lead-capture pages.
- **Included:** Fabric.js Poster Studio (`design_json`, KVJ Brand Kit, 5 MB `thrive-assets`, PNG/JPG export), CodeMirror 6 HTML/CSS/JS Landing Page Builder, `<iframe sandbox="allow-scripts">` preview, isolated public publishing + `POST /api/public/forms/[slug]` with rate-limit/honeypot/anti-overwrite protection.
- **Dependencies:** M2, M5 (`thrive-assets` & Campaigns).
- **Estimated Effort:** 8–12 developer-days.
- **Testing & Acceptance:** Preview/published XSS isolation tests, public form spam/dedup/consent tests, referenced-asset archival protection.

### Milestone 7 — Social/Ad Tracking & Telegram Mini App
- **Objective:** Add organic social/ad budget planning and the mobile Telegram Mini App companion.
- **Included:** Social Platform Registry, Content Calendar (manual publish confirmation), Ad Campaign `> ₹0` budget approval & manual metrics, `/tg/*` Telegram Mini App (`initData` HMAC auth, Home, Leads, Follow-ups completion, Notifications, Profile).
- **Dependencies:** M3, M5 (Telegram Bot), M6 (Assets/Pages).
- **Estimated Effort:** 5–7 developer-days.
- **Testing & Acceptance:** `initData` replay/HMAC tests, budget approval gate tests, `N/A` metric integrity tests.

### Milestone 8 — Revenue Analytics, Final QA & Production Readiness
- **Objective:** Deliver the CEO Executive Dashboard, division analytics, and complete security/performance/backup verification.
- **Included:** CEO Dashboard, 5-tier Revenue integrity (latest submitted Proposal version, Won by `actual_close_date`, `Collected Cash = N/A`), Indian FY / INR reporting, division- & scope-filtered cache and audited CSV exports, Playwright E2E suite, security/IDOR/XSS suite, k6 load tests (10/50/100/1,000 simulated users), and encrypted non-Git `pg_dump` restore test.
- **Dependencies:** M1–M7.
- **Estimated Effort:** 5–7 developer-days.
- **Testing & Acceptance:** All 6 financial integrity assertions, full regression pass, backup restore verified.

**Total Planning Estimate (M0–M8):** **48–69 developer-days** *(planning estimate only, not a fixed delivery commitment)*.

---

## 2. Critical Owner Approval Gates

Approval of Prompt 26 is **not** automatic approval for infrastructure provisioning, DNS changes, production deployment, paid services, or destructive operations. Implementation must follow these separate gates:
1. **Gate 1 (Start M0 Assessment):** Owner approves starting M0 assessment and prerequisite verification.
2. **Gate 2 (Infra Provisioning):** Owner separately approves provisioning the independent Supabase project (or separate alternative-host review), DNS/subdomain changes, and backup destination.
3. **Gate 3 (M0 Review):** M0 completion evidence is reviewed.
4. **Gate 4 (Start M1):** Owner explicitly approves moving to M1.
5. **Subsequent Gates:** Owner approval required before applying migrations to staging/production, configuring M5 OAuth/Bot/SMTP credentials, activating any paid service (`> ₹0`), executing destructive operations, publishing the first live landing page, or deploying to production.

---

## 3. Final Project Readiness Assessment

| Dimension | Readiness Status | Notes / Blocking Prerequisites |
| :--- | :--- | :--- |
| **Product Requirements** | **Ready** | Prompts 01–24 & 26 fully consolidated; exclusions locked. |
| **Business Architecture** | **Ready** | Workflows, divisions, financial tiers, and RBAC rules complete. |
| **Technical Architecture** | **Ready** | Next.js BFF + Central Supabase (`thrive`) + MIT open-source stack defined. |
| **Database Design** | **Ready with Conditions** | Conceptual entities complete; SQL migrations await M0 Supabase project. |
| **Security Design** | **Ready with Conditions** | Controls & 7 test scenarios defined; runtime verification occurs in M1–M8 QA. |
| **UI/UX Planning** | **Ready** | Layouts, views, mobile Mini App, and KVJ branding guidelines defined. |
| **External Integrations** | **Ready with Conditions** | Requires owner OAuth apps, Telegram Bot token, and optional ESP decision. |
| **Infrastructure** | **Not Ready (Owner Gate)** | Blocked on M0: Supabase free slot, hosting verification, domain/subdomain, backup target. |
| **QA Strategy** | **Ready** | Unit, integration, E2E, security, and k6 load test plans defined. |
| **Implementation Roadmap** | **Ready** | M0–M8 sequenced with dependencies, gates, and tracker ready. |

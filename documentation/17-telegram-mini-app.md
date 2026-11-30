# THRIVE — Telegram Mini App Planning & Architecture

**Document Status:** Planning Stage 17 (Prompt 17)  
**Product:** THRIVE by KVJ Analytics  
**Module:** Telegram Mini App Mobile Companion (`thrive` schema)  
**Primary References:**  
- [03-technical-architecture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/03-technical-architecture.md)  
- [05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md)  
- [07-crm-lead-generation.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/07-crm-lead-generation.md)  
- [08-marketing-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/08-marketing-management.md)  
- [16-telegram-bot-integration.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/16-telegram-bot-integration.md)

---

## 1. Executive Summary

This document defines the architecture, security model, mobile UX, and MVP roadmap for the **THRIVE Telegram Mini App**—a lightweight, mobile-first companion hosted inside the existing Next.js application and launched from the official KVJ THRIVE Telegram Bot (Prompt 16). It enables authorised team members to check dashboards, view assigned Leads, complete due follow-ups, and review notifications on mobile without reproducing the full THRIVE web platform or introducing any paid SaaS dependencies.

---

## 2. Business Objective

Provide KVJ Analytics' field and management team with instant, touch-friendly mobile access to high-priority CRM and follow-up workflows directly inside Telegram, reducing response times on hot enquiries while keeping heavy authoring (HTML Email Designer, Creative Studio, Landing Page Builder) on the main THRIVE web application.

---

## 3. Product Scope and Boundaries

- **In Scope:** Mobile companion views (Dashboard, Leads, Follow-ups, Notifications, Profile/Connection Settings; plus Phase 2 Marketing/BD summaries) and permission-controlled quick actions.
- **Out of Scope:** Full HTML/Creative/Landing Page editors, bulk email campaign creation, private Gmail/Outlook mailbox reading, and general task management (handled by the separate Task Management application).

---

## 4. Technical Architecture

- **Platform:** Official **Telegram Mini Apps (Web Apps)** SDK (`telegram-web-app.js` / open-source TypeScript wrapper) served over HTTPS from a dedicated mobile-optimised Next.js route group (`/tg/...`).
- **Launch Points:** BotFather Menu Button (`Open THRIVE`) and `web_app` inline buttons attached to Prompt 16 personal notifications.
- **Backend Mediation:** All data reads and mutations execute through Next.js BFF APIs. The Mini App frontend **never** connects directly to PostgreSQL or holds Supabase `service_role` keys, OAuth tokens, or `TELEGRAM_BOT_TOKEN`.
- **Zero UCT Dependency:** Strictly uses the Central Database's `thrive` schema.

---

## 5. Authentication and Security

### 5.1 Identity Chain
`Telegram Identity (initData)` → **Server HMAC Verification** → **Prompt 16 1:1 Link (`thrive.telegram_user_connections`)** → **Central Auth UUID (`auth.users`)** → **Active THRIVE Profile (`thrive.users`)** → **THRIVE RBAC & RLS**.

### 5.2 Mandatory Security Controls
1. **Server-Side `initData` Verification:** On launch, the Mini App sends `window.Telegram.WebApp.initData` to `POST /api/tg/auth/verify`. The backend computes the HMAC-SHA256 signature using `TELEGRAM_BOT_TOKEN` per Telegram's official spec—**never** trusting client-parsed `initDataUnsafe`.
2. **Replay & Freshness Check:** Validate `auth_date` is recent (e.g., within **5–15 minutes**); reject stale or replayed payloads.
3. **1:1 Linked Account & Active Status Check:** Verify `telegram_user_id` is actively linked to exactly one active `thrive.users` record (respecting Prompt 16's strict 1:1 binding rule). Unlinked Telegram users see only a prompt to link via THRIVE Web.
4. **Short-Lived Session:** Issue a short-lived signed session token (`HttpOnly` cookie or scoped Bearer token, e.g. 30–60 min) verified on every `/api/tg/*` call against current `thrive.users.status` and `telegram_user_connections.status`.
5. **Immediate Revocation:** Disconnecting Telegram or deactivating the user in THRIVE immediately blocks subsequent Mini App API calls.
6. **Strict Data Isolation:** Enforce Prompt 05 RBAC and division isolation (`Own Only` default, Training BD vs. Project BD separation, zero private mailbox exposure).

---

## 6. Mini App Navigation and Feature Structure

Mobile-first bottom navigation bar (4–5 tabs) + Telegram `BackButton` integration:

| Section | Capabilities | Phase |
| :--- | :--- | :--- |
| **A. Home Dashboard** | Personal welcome, Assigned Leads count, Hot Leads count, Pending/Overdue Follow-ups, Recent Notifications, Pending Approvals count (if authorised). | **MVP** |
| **B. CRM / Leads** | Search & filter authorised Leads, view status/priority/source/division, view permitted Lead details, and `Open Full Record in THRIVE` (`WebApp.openLink`). | **MVP** |
| **C. Follow-ups** | View upcoming & overdue follow-ups with linked Lead/Org, mark follow-up `Completed` (with mandatory outcome note), open full record in THRIVE. *(Not a Task Management replacement.)* | **MVP** |
| **D. Notifications** | View recent in-app/THRIVE notifications, mark as read, tap to open related record. | **MVP** |
| **E. Profile & Settings** | User role/division summary, Telegram link status, notification toggles (personal), `Open THRIVE Settings`, and `Disconnect Telegram`. | **MVP** |
| **F. Marketing** | View authorised campaign summaries, status/dates, and lead counts; open in THRIVE. | **Phase 2** |
| **G. Business Development** | Division-isolated Training BD / Project BD pipeline & expected revenue summaries. | **Phase 2** |

---

## 7. Role and Permission Matrix

Follows Prompt 05 (`Own Only` default; configurable `Same Division/Team Read`; strict division separation; zero private Gmail/Outlook access; Telegram group membership grants **zero** data access):

| Mini App Feature | Super Admin | CEO / Management | Marketing | Sales | Training BD | Project BD |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Home Dashboard** | Own/System | Company Summary | Mktg/Leads | Own/Team | Own/Training Div | Own/Project Div |
| **Leads (View / Filter)** | All | All (Read) | All/Mktg | Own/Team | Own/Training Div | Own/Project Div |
| **Follow-ups (View / Complete)** | All | All (View only) | Own/Team | Own/Team | Own/Training Div | Own/Project Div |
| **Lead Status / Note Quick Action** *(Ph 2)* | Yes | No | Mktg Leads | Own/Team | Own/Training Div | Own/Project Div |
| **Marketing Summary** *(Ph 2)* | All | All | All | Active | Active | Active |
| **BD Pipeline Summary** *(Ph 2)* | All | All | Summary | Assigned | Training BD Only | Project BD Only |
| **Notifications & Profile** | Own | Own | Own | Own | Own | Own |

---

## 8. Quick Actions and Workflows

- **MVP Quick Actions:**
  1. **Complete Follow-up:** User taps follow-up → enters brief outcome note → `POST /api/tg/follow-ups/[id]/complete` → server validates RBAC, ownership, and `Scheduled`/`Overdue` state → marks `Completed` + logs `audit_logs` + returns updated state.
  2. **Acknowledge Notification:** Marks notification read.
- **Phase 2 Quick Actions:** Update permitted Lead status, add short Lead activity note, and approve/reject items *only* for existing THRIVE approval workflows (e.g., campaign budget approval) where user holds explicit `Approve` permission.
- **Safety:** Every mutation uses an `idempotency_key` to prevent double-tap duplicate submissions on mobile networks.

---

## 9. API and Integration Contracts

- **Authentication Endpoint:** `POST /api/tg/auth/verify` (validates `initData`, verifies Prompt 16 link & `thrive.users` active status, returns short-lived session).
- **Data Endpoints:** Reuse existing THRIVE BFF domain services via lightweight mobile-projected `/api/tg/*` endpoints (returning only mobile-needed fields with server-side pagination, e.g. 15–20 items/page).
- **Handoff to Web:** Tapping `Open in THRIVE` invokes `Telegram.WebApp.openLink(url)` to open the authenticated THRIVE web record in the external/in-app browser.

---

## 10. Database Conceptual Requirements

- **Zero Duplicate Entities:** Reuses `thrive.users`, `thrive.leads`, `thrive.follow_ups`, `thrive.notifications`, `thrive.telegram_user_connections`, and `thrive.audit_logs` exclusively in the `thrive` schema.
- **Session & Audit:** A separate Mini App session table is **not required** for MVP—using a short-lived signed JWT checked against `thrive.users.status` and `telegram_user_connections.status` keeps the schema lean, while all Mini App mutations write to `thrive.audit_logs` with `channel = 'telegram_mini_app'`. *(No SQL/DDL in this stage.)*

---

## 11. Performance and Reliability

- **Mobile UX:** Syncs with `Telegram.WebApp.themeParams` (light/dark mode), uses skeleton loaders, explicit empty states, offline/retry banners for idempotent GETs, and touch-friendly 44px+ tap targets.
- **Load & Quotas:** Paginated queries, short-TTL dashboard count caching, and request throttling; **1,000 concurrent simulated users** remains a post-MVP load-testing target, not a guaranteed free-tier capacity claim.

---

## 12. Zero-Cost Feasibility

- **$0 Additional Cost:** Uses the free official Telegram Mini Apps platform, existing Next.js hosting, and existing Central Supabase project.
- **Constraints:** Subject to existing hosting bandwidth/serverless limits and Supabase connection pooling; no paid services assumed or activated.

---

## 13. MVP / Phase 2 / Future Roadmap

- **MVP:** Server-side `initData` HMAC auth + Prompt 16 1:1 link check, Home Dashboard, Authorised Leads list/detail + Open in THRIVE, Follow-ups list + Complete Follow-up (with outcome note), Notifications + Mark Read, Profile & Disconnect Telegram, strict RBAC & `Own Only` / division isolation.
- **Phase 2:** Lead status/note quick actions, Marketing campaign summaries, division-isolated Training BD / Project BD summaries, existing approval quick actions.
- **Future:** Advanced mobile executive insights and richer field-BD workflows based on adoption.

---

## 14. Dependencies
- **Prompt 03 (Technical Architecture):** Next.js BFF + Supavisor pooling.
- **Prompt 05 (RBAC):** Roles, `Own Only` default, division isolation, audit logs.
- **Prompt 07 (Leads) & Prompt 08 (Marketing):** Lead & Campaign data models.
- **Prompt 16 (Telegram Bot Integration):** Approved personal-only MVP notifications, 1:1 `telegram_user_connections`, `TELEGRAM_BOT_TOKEN`, and launch entry points.

---

## 15. Risks and Mitigations
- **Spoofed / Stale `initData`:** Mitigated by server-side HMAC-SHA256 verification and strict `auth_date` TTL check (5–15 min).
- **Unlinked / Revoked Users:** Blocked immediately at `/api/tg/auth/verify` and on every API request.
- **Division Data Leakage:** Enforced server-side via BFF RBAC + PostgreSQL RLS.
- **Mobile Double-Tap / Network Drops:** Mitigated via `idempotency_key` on mutations and clear retry UI.

---

## 16. Acceptance Criteria
1. **AC-TMA-01:** Server rejects tampered or expired `initData` and unlinked Telegram accounts.
2. **AC-TMA-02:** Disconnecting Telegram or deactivating a user in THRIVE immediately revokes Mini App access.
3. **AC-TMA-03:** Users see only Leads and Follow-ups permitted by their Prompt 05 role, `Own Only` scope, and division (Training BD vs. Project BD).
4. **AC-TMA-04:** Completing a follow-up requires an outcome note, updates THRIVE, and writes an audit log entry.
5. **AC-TMA-05:** No private Gmail/Outlook mailbox data, Supabase keys, or bot tokens are exposed to the Mini App frontend.
6. **AC-TMA-06:** MVP operates with zero paid Telegram or third-party Mini App services.

---

## 17. Unresolved Decisions
1. **`auth_date` Replay Window:** Confirm preferred `initData` max age (recommended **10 minutes**) before requiring Mini App reopen/re-auth.
2. **Marketing & BD Summaries Timing:** Confirm keeping Marketing (Section 4D) and BD Summaries (Section 4E) in **Phase 2** so MVP launches quickly with Leads, Follow-ups, Dashboard, and Notifications.

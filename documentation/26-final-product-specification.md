# THRIVE — Final Consolidated Product & Technical Specification

**Document Status:** Final Consolidation (Prompt 26)  
**Product:** THRIVE  
**Brand:** THRIVE by KVJ Analytics  
**Tagline:** *Manage Growth. Build Success.*  
**Category:** Marketing, CRM, Sales and Business Development Platform  
**Scope:** Master consolidation of Prompts 01–25 (Planning-Only; no code, SQL, or deployments).

---

## PART A — DOCUMENTATION INVENTORY & CONFLICT AUDIT

### 1. Documentation Inventory (Prompts 01–25)
| Prompt | File | Module / Scope | Key Dependencies | Status |
| :--- | :--- | :--- | :--- | :--- |
| **01** | [01-product-vision.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/01-product-vision.md) | Product Vision, Brand & Objectives | None | Approved |
| **02** | [02-complete-business-requirements.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/02-complete-business-requirements.md) | Complete Business Requirements & Scope | 01 | Approved |
| **03** | [03-technical-architecture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/03-technical-architecture.md) | Technical Architecture & Stack | 01–02 | Approved *(DB host updated in 04)* |
| **04** | [04-central-database-architecture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/04-central-database-architecture.md) | Independent Central Database (`thrive` + `task_management`) | 01–03 | Approved |
| **05** | [05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md) | Auth, Multi-User Lifecycle & RBAC | 03–04 | Approved |
| **06** | [06-organisation-department-contact-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/06-organisation-department-contact-management.md) | Organisations, Departments & Contacts | 04–05 | Approved |
| **07** | [07-crm-lead-generation.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/07-crm-lead-generation.md) | CRM & Lead Generation | 05–06 | Approved |
| **08** | [08-marketing-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/08-marketing-management.md) | Marketing Planning, Campaigns & Attribution | 05–07 | Approved |
| **09** | [09-gmail-outlook-integration.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/09-gmail-outlook-integration.md) | Gmail & Outlook OAuth 2.0 Integration | 05–07 | Approved |
| **10** | [10-unified-inbox-communication-history.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/10-unified-inbox-communication-history.md) | Unified Inbox & CRM Communication History | 05–09 | Approved |
| **11** | [11-html-email-designer.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/11-html-email-designer.md) | HTML Email Designer & Template Library | 05, 09, 10 | Approved |
| **12** | [12-email-campaign-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/12-email-campaign-management.md) | Email Campaign Management & Suppression | 05–11 | Approved |
| **13** | [13-poster-creative-studio.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/13-poster-creative-studio.md) | Poster & Creative Studio (`thrive-assets`) | 05, 08, 11–12 | Approved |
| **14** | [14-custom-html-landing-page-builder.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/14-custom-html-landing-page-builder.md) | Custom HTML Landing Page Builder | 05, 08, 13 | Approved |
| **15** | [15-landing-page-publishing-lead-capture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/15-landing-page-publishing-lead-capture.md) | Landing Page Publishing & Lead Capture | 05, 07–08, 12–14 | Approved |
| **16** | [16-telegram-bot-integration.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/16-telegram-bot-integration.md) | Telegram Bot API Integration | 05, 07–08, 12, 15 | Approved |
| **17** | [17-telegram-mini-app.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/17-telegram-mini-app.md) | Telegram Mini App Mobile Companion | 03, 05, 07–08, 16 | Approved |
| **18** | [18-whatsapp-integration.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/18-whatsapp-integration.md) | WhatsApp Free Sharing & Future Cloud API | 05–08, 15–17 | Approved |
| **19** | [19-advertising-social-media-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/19-advertising-social-media-management.md) | Advertising & Social Media Management | 05–08, 13–15, 18 | Approved |
| **20** | [20-sales-business-development.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/20-sales-business-development.md) | Common Sales & BD Framework | 05–19 | Approved |
| **21** | [21-training-business-development.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/21-training-business-development.md) | Training Business Development | 05–08, 20 | Approved |
| **22** | [22-project-business-development.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/22-project-business-development.md) | Project Business Development | 05–08, 20–21 | Approved |
| **23** | [23-activities-follow-ups.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/23-activities-follow-ups.md) | Shared Activities, Follow-ups & Reminders | 05–08, 20–22 | Approved |
| **24** | [24-revenue-business-analytics.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/24-revenue-business-analytics.md) | Revenue, Business Analytics & Dashboards | 01–23 | Approved |
| **25** | [25-security-performance-zero-cost-qa.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/25-security-performance-zero-cost-qa.md) | Security, Performance, Zero-Cost & QA | 01–24 | Approved |

### 2. Conflict & Duplication Audit (Conflict-Resolution Register)
| ID | Issue / Conflict Found Across Docs | Resolution Applied (Authoritative Rule) |
| :--- | :--- | :--- |
| **CNF-01** | Prompt 03 assumed reusing `UCT`'s Supabase project; Prompt 04 mandated a **new independent Central Supabase Database**. | **Prompt 04 supersedes Prompt 03:** THRIVE uses the new independent Central Database (`thrive` schema), with **zero** `UCT` connection. |
| **CNF-02** | Prompt 04 & 25 noted private Git repo as a possible free `pg_dump` target; Prompt 26 prohibits raw DB dumps in private Git repos. | **Prompt 26 supersedes:** Raw database dumps must **never** be stored in a Git repository; use an encrypted, access-restricted cloud/object backup destination. |
| **CNF-03** | Prompt 11 set a 2 MB image cap; Prompt 13 needs higher-res poster assets. | **Both preserved by asset type:** `2 MB` max for email-safe images (`is_email_safe = true`); `5 MB` max for poster/creative assets. |
| **CNF-04** | Prompt 09 noted 100–500/day Gmail limits; Prompt 11/12 locked **50 emails/user/day** THRIVE safety cap for 1:1/test sends, and zero bulk sending on personal OAuth. | **50/user/day cap** is authoritative for 1:1/test sending; bulk marketing requires a separate approved ESP/SMTP adapter (disabled until configured). |
| **CNF-05** | Prompt 02 listed Creative Studio & Telegram Bot in Phase 2, while Prompts 13 & 16 defined lean MVPs for both. | **Milestone-sequenced MVP:** M1–M4 build Core Auth/RBAC, CRM, Leads, Opportunities/Proposals/Activities, and Training/Project BD; M5–M7 build Marketing, 1:1 Email/Inbox, Email Designer, WhatsApp, Telegram Bot/Mini App, Poster Studio, Landing Pages, and Social/Ads; M8 delivers Revenue Analytics & Final QA. |
| **CNF-06** | Prompt 05/06/20 left `Own Only` vs `Same Division Read` configurable. | **`Own Only` is the mandatory default**, with `Same Division/Team Read` available as an explicit Super Admin configuration toggle. |
| **CNF-07** | Prompt 11 evaluated MJML vs. React Email; MJML was selected as the approved compiler. | **MJML (`mjml-browser`)** is recorded as the approved default email HTML compiler. |

---

## PART B — FINAL PRODUCT SCOPE

### 3. Consolidated Product Definition & Module Boundaries
**THRIVE by KVJ Analytics** (*"Manage Growth. Build Success."*) is KVJ Analytics' centralised **Marketing, CRM, Sales, and Business Development Platform** across 20 integrated modules:
- **Shared Core:** Auth & RBAC (05), Organisations/Departments/Contacts (06), Leads (07), Marketing & Campaigns (08), Gmail/Outlook OAuth (09), Unified Inbox & CRM Comms (10), HTML Email Designer (11), Email Campaigns (12), Poster & Creative Studio (13), Landing Page Builder (14), Landing Page Publishing & Lead Capture (15), Telegram Bot (16), Telegram Mini App (17), WhatsApp Sharing (18), Advertising & Social Media (19), Common Sales & Opportunities (20), Shared Activities & Follow-ups (23), and Revenue & Business Analytics (24).
- **Division-Specific Extensions:** **Training BD (21)** and **Project BD (22)** extend `thrive.opportunities` and `thrive.proposals` with division-specific catalogues and scoping fields while enforcing strict cross-division isolation.

### 4. Final Operational Exclusions
Permanently **out of scope**: LMS, student/trainer attendance, batch timetables, exams/student progress, payroll, employee attendance, accounting/invoicing, payment reconciliation, detailed project execution, developer sprints, source-code repositories, bug tracking, and full Task Management (handled by the separate Task Management app).

---

## PART C — FINAL TECHNICAL ARCHITECTURE & STACK

### 5. Central Database Architecture
- **New Independent Supabase Project (Approved Target Architecture):** Zero `UCT` dependency, zero app data in `public`. If an independent Supabase project slot is unavailable, **do not silently switch to another PostgreSQL host**; treat any alternative host as a separate architecture decision requiring explicit owner approval and a documented review of Auth, Storage, APIs, RLS, migrations, and operational impact.
- **Schemas:** `thrive` (THRIVE app), `task_management` (separate Task Management app), minimal `shared` (cross-app registry), and `auth` (Supabase Auth central identity `auth.users`).
- **Isolation:** Least-privilege PostgreSQL grants per app role, explicit PostgREST schema exposure, mandatory RLS on all `thrive` tables, and server-only `service_role` keys.

### 6. Consolidated Technology Stack
| Layer | Selected Technology | Licence / Cost | Purpose & Risk Mitigation |
| :--- | :--- | :--- | :--- |
| **Frontend & BFF** | Next.js (App Router) + React + TypeScript + Tailwind CSS | MIT ($0) | Unified responsive UI + secure server-side BFF APIs; eliminates separate paid backend. |
| **Validation** | Zod + React Hook Form | MIT ($0) | Shared client/server schema validation. |
| **Database & Auth** | Independent Central Supabase (PostgreSQL + Auth + Storage) | Existing / Free-tier ($0) | `thrive` schema + RLS + `thrive-assets` bucket; verify free-tier 2-project limit in M0. |
| **Email OAuth** | Google Gmail API & Microsoft Graph API (Delegated OAuth 2.0) | Free Official APIs | User-owned 1:1 email & test sends; AES-256-GCM encrypted tokens; 50/day cap. |
| **Email Compiler** | **MJML (`mjml-browser`)** *(Approved Default)* + CodeMirror 6 + DOMPurify | MIT ($0) | Email-safe table HTML compilation & sanitised source editing. |
| **Poster Studio** | Fabric.js (v6) | MIT ($0) | Editable JSON canvas + client-side PNG/JPG export (`jsPDF` in Phase 2). |
| **Landing Pages** | CodeMirror 6 + `<iframe sandbox="allow-scripts">` + Isolated Origin/CSP | MIT / Web Std ($0) | Full HTML/CSS/JS authoring with strict XSS/origin isolation. |
| **Messaging** | Telegram Bot API + Mini Apps SDK + WhatsApp `wa.me` links | Free Official APIs | Personal alerts, mobile companion & zero-cost click-to-chat. |
| **Background Jobs** | DB-backed `thrive.background_jobs` + Free Cron / Edge Functions | Existing ($0) | Throttled queues with `idempotency_key` & exponential backoff. |
| **Testing** | Vitest + Playwright + k6 | MIT / AGPL ($0) | Unit, integration, E2E, security & 1,000-user simulated load tests. |

---

## PART D — FINAL DATABASE & MODULE ARCHITECTURE

### 7. Consolidated Entity Inventory (`thrive` Schema Only — No SQL/DDL)
| Entity (`thrive.*`) | Owning Module | Purpose & Key Relationships | Sensitivity / RLS | Phase |
| :--- | :--- | :--- | :--- | :--- |
| `users`, `roles`, `permissions`, `audit_logs` | Auth & RBAC (05) | App memberships (`auth.users` FK), RBAC, immutable audit trail | High / Admin & Self | MVP |
| `organisations`, `departments`, `contacts` | CRM Master (06) | Institutional/corporate hierarchy & contacts (`Own Only` default) | Medium / Owner+Div | MVP |
| `leads`, `lead_sources`, `lead_assignment_history` | Leads (07) | Inbound/outbound enquiries, attribution, conversion to Opp | Medium / Owner+Div | MVP |
| `marketing_plans`, `campaigns`, `campaign_touchpoints`, `marketing_channels` | Marketing (08) | Plans, campaigns, UTMs, first/latest attribution | Low–Med / Mktg+CEO | MVP/Ph2 |
| `email_accounts`, `email_messages`, `email_crm_links`, `user_email_preferences` | Email & Inbox (09–10) | Encrypted OAuth tokens, private inbox cache, CRM-logged comms | **Critical** / Owner-only (`email_accounts`) | MVP |
| `email_templates`, `email_template_categories`, `email_assets`, `email_test_logs` | Email Designer (11) | Block/HTML templates, brand presets, 2 MB assets, test logs | Medium / Scope-based | MVP |
| `email_campaigns`, `email_segments`, `email_consent_records`, `email_suppression_list`, `email_campaign_recipients`, `email_tracking_events` | Email Campaigns (12) | Consent/suppression, segments, queue, delivery & tracking | High / Mktg+Admin | MVP*(prep)/Ph2 |
| `creative_designs`, `creative_templates`, `creative_assets`, `creative_brand_settings`, `creative_categories` | Creative Studio (13) | Editable Fabric.js `design_json`, KVJ brand kit, 5 MB assets | Medium / Scope-based | MVP |
| `landing_pages`, `landing_page_versions`, `landing_page_templates`, `landing_page_metadata`, `landing_page_forms`, `landing_page_form_fields`, `landing_page_submissions`, `landing_page_publish_history` | Landing Pages (14–15) | Source, versions, SEO, forms, spam-checked submissions | High / Mktg+Div | MVP |
| `telegram_link_tokens`, `telegram_user_connections`, `telegram_notification_preferences`, `telegram_notification_queue`, `telegram_delivery_logs` | Telegram (16–17) | 1:1 bot linking, preferences, async alert queue | High / Owner-only | MVP |
| `whatsapp_templates`, `whatsapp_consent_records` | WhatsApp (18) | Prefilled templates & separate WA consent | Medium / RBAC | MVP |
| `social_platform_accounts`, `social_content_posts`, `advertising_campaigns`, `advertising_performance_snapshots` | Social & Ads (19) | Profile registry, content calendar, manual ad budgets/metrics | Medium / Mktg+CEO | MVP |
| `opportunities`, `opportunity_stage_history`, `opportunity_requirements`, `proposals`, `proposal_versions`, `commercial_approvals`, `opportunity_lost_reasons` | Sales & BD (20) | Shared pipeline (`Training BD` / `Project BD`), immutable proposals | High / Div+Owner | MVP |
| `training_programmes`, `training_programme_versions`, `training_opportunity_details`, `training_proposal_details` | Training BD (21) | Catalogue & 1:1 extensions of `opportunities`/`proposals` | High / Training BD Only | MVP |
| `project_categories`, `project_services`, `project_service_versions`, `project_opportunity_details`, `project_proposal_details`, `project_opportunity_partners` | Project BD (22) | Catalogue & 1:1 extensions of `opportunities`/`proposals` | High / Project BD Only | MVP |
| `activities`, `follow_ups`, `activity_types`, `activity_outcomes`, `background_jobs` | Activities & Core (23) | Shared interaction log, due/overdue reminders, async job queue | Medium / Div+Owner | MVP |

### 8. Module Dependency Map
1. **M0:** Infrastructure & environment prerequisites (Independent Supabase availability/provisioning, hosting, domain/subdomain, encrypted non-Git backup destination, env structure, initial Super Admin email, KVJ logo).
2. **M1:** Core Foundation, Auth (`auth.users`) & RBAC (`thrive` schema, RLS, Audit Logs).
3. **M2:** Organisations, Departments, Contacts & Leads.
4. **M3:** Opportunities, Proposals, Approvals, Shared Activities & Follow-ups.
5. **M4:** Training BD & Project BD Extensions & Catalogues (parallelisable after M3).
6. **M5:** Marketing, 1:1 Gmail/Outlook (OAuth setup here), Unified Inbox, Email Designer, WhatsApp & Telegram Bot (`@BotFather` setup here).
7. **M6:** Poster Studio & Landing Page Builder / Public Publishing.
8. **M7:** Social/Ads Tracking & Telegram Mini App.
9. **M8:** Revenue Analytics, Final QA & Production Readiness.

---

## PART E — FINAL BUSINESS & FINANCIAL RULES

### 9. Consolidated Business Rules Register
| Rule ID | Rule Summary | Source | Module | Priority | Test Ref |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **BR-01** | Public signup disabled; invitation-only + one-time Super Admin bootstrap | 05 | Auth | P0 | AC-AUTH-01 |
| **BR-02** | `Own Only` default visibility; `Training BD` & `Project BD` (including catalogues) strictly isolated | 05, 20–23 | All | P0 | AC-RBAC-02/03 |
| **BR-03** | Super Admin & CEO visibility must never expose private employee Gmail/Outlook mailbox content | 05, 09–10, 24 | Email/CEO | P0 | AC-MAIL-01 |
| **BR-04** | Exact email duplicate blocks Contact duplication; uncertain matches require manual merge | 06–07 | CRM/Leads | P0 | AC-CRM-03 |
| **BR-05** | `Original Lead Source` is immutable across updates, reassignments & Opp conversion | 07–08, 20 | Leads/Mktg | P0 | AC-SLS-02 |
| **BR-06** | Stale Lead = 7 calendar days without activity (no auto-reassignment) | 07, 23 | Leads/Act | P1 | AC-ACT-06 |
| **BR-07** | `Won` Opp requires Final Value + Close Date; `Lost` requires Lost Reason | 20–22 | Sales/BD | P0 | AC-SLS-03 |
| **BR-08** | Submitted `proposal_versions` are immutable; self-approval prohibited | 20 | Proposals | P0 | AC-SLS-04 |
| **BR-09** | `budget > ₹0` requires CEO/Super Admin approval | 08, 12, 19 | Mktg/Ads | P0 | AC-ASM-04 |
| **BR-10** | Email marketing requires `Consented` status + max 2 emails/recipient/7 days + global suppression | 12 | Campaigns | P0 | AC-CMP-01/02 |
| **BR-11** | Personal Gmail/Outlook OAuth capped at 50/user/day; never used for bulk blasts | 09, 11–12 | Email | P0 | AC-CMP-03 |
| **BR-12** | WhatsApp click ≠ delivery; Telegram API accept ≠ end-user read; 1:1 Telegram binding | 16, 18 | Messaging | P0 | AC-WA-03, AC-TG-06 |
| **BR-13** | Unverified public form submissions never overwrite trusted Contact records | 15 | Landing | P0 | AC-LPP-05 |
| **BR-14** | Shared Activities/Follow-ups remain common across divisions; `Overdue` is dynamically calculated (`Pending` & `due_at < NOW()`); reschedule preserves `previous_due_at` | 23 | Activities | P0 | AC-ACT-02 |
| **BR-15** | Training BD MVP includes `Professional Programmes`; Institutional gate requires Programme, Participant Range, Delivery Mode & Decision-Maker/HOD Contact before advancing past `Requirement Understanding` | 21 | Training BD | P0 | AC-TBD-01/02 |
| **BR-16** | Project BD gate requires Business Problem, Category, Decision-Maker & Indicative Scope/Timeline before advancing past `Requirement Understanding`, plus **Technical Feasibility Review** before a Project proposal reaches `Proposal Submitted` | 22 | Project BD | P0 | AC-PBD-02/05 |
| **BR-17** | Renewal Opportunities are separate Opportunity records linked via `parent_opportunity_id` | 21–22, 24 | Sales/BD | P0 | AC-ANA-02 |

### 10. Consolidated Financial Rules
- **5 Financial Tiers:**
  1. `Estimated Revenue`: `estimated_deal_value` on active Opportunities.
  2. `Proposed Revenue`: `commercial_value` on the **latest eligible submitted proposal version only** (multiple versions never double-counted).
  3. `Weighted Forecast`: `Estimated Deal Value × approved stage probability`.
  4. `Confirmed Won Revenue`: `final_deal_value` on `Won` Opportunities, **attributed using `actual_close_date`**.
  5. `Collected Cash`: **`N/A`** until a verified external accounting source exists (never inferred from `Won` status).
- **Exclusions & Scoping:** `Lost`, `On Hold`, and `Incomplete Value` deals excluded from active forecasts; recurring renewals tracked via separate linked Opportunities (`parent_opportunity_id`). Dashboard **cache and export logic must strictly respect the current user's permitted division and record scope**.
- **Currency & FY:** **INR (₹) default**; **Indian Financial Year (1 April – 31 March)**; never sum mixed currencies without an approved FX policy.

---

## PART F — SECURITY, ZERO-COST & BACKUP

### 11. Security Master Checklist
- Invitation-only auth + non-hardcoded Super Admin bootstrap + immediate active-user check in **both BFF middleware and PostgreSQL RLS** so a deactivated user's old JWT cannot retain access through any direct API path.
- Server-side RBAC + RLS + `Own Only` + division isolation; denied access audit events recorded via a **trusted server-side mechanism**.
- AES-256-GCM OAuth token encryption; zero secrets in code/Git/docs/client/logs.
- Zod validation, rate limits, 2 MB/5 MB upload caps, email HTML sanitisation/escaping, `<iframe sandbox="allow-scripts">` + isolated public landing-page origin + CSP, Telegram `initData`/webhook HMAC, public form anti-spam, and audited CSV exports.
- All 7 security test scenarios from Prompt 25 Section 3 must pass before launch.

### 12. Zero-Cost Resource Register & Backup Strategy
- **₹0 Additional Software Cost Target:** Reuses Next.js, MIT open-source libraries, official free Telegram/WhatsApp/OAuth APIs, and the new Central Supabase project (if a free-tier project slot is available; **no auto-upgrade** without owner approval).
- **Backup Strategy (Prompt 26 Update):** Scheduled encrypted external `pg_dump` backups + `thrive-assets` exports stored in an **access-restricted external backup destination (never a private Git repository)**, with documented retention, encryption key backup (`EMAIL_TOKEN_ENCRYPTION_KEY`), migration rollback scripts, and mandatory restore testing before claiming backup readiness.

---

## PART G — FINAL MVP PRIORITISATION & PLANNING ACCEPTANCE

### 13. MVP / Phase 2 / Future Summary
- **MVP (Commercially Useful Core at ₹0):** Auth/RBAC, Organisations/Contacts/Leads, Common Opportunities/Proposals/Approvals, Training BD & Project BD, Shared Activities/Follow-ups, 1:1 Gmail/Outlook + Unified Inbox, HTML Email Designer, Email Campaign Prep & Suppression (bulk send disabled until provider configured), Poster Studio, Sandboxed Landing Page Builder & Public Lead Capture, WhatsApp Click-to-Chat, Personal Telegram Bot & Mini App basics, Organic/Manual Social & Ad Budget Tracking, and Executive/Division Analytics.
- **Phase 2:** Bulk ESP delivery activation, Template-based Proposal PDF generation, Historical pipeline snapshots, Recurring Follow-ups, Existing-contact Email OTP, Shared Telegram groups, Quiet Hours, SVG/PDF poster export, Automated drips.
- **Future:** Meta/Google/LinkedIn Ad APIs, Official WhatsApp Cloud API, AI image/forecasting tools (all requiring explicit owner approval).

### 14. Final Planning Acceptance Criteria
1. All 25 prior planning documents inventoried with conflicts resolved transparently (`AC-DOC-01`).
2. Independent Central Database (`thrive` schema, zero `UCT`) and strict operational exclusions preserved (`AC-ARC-01`).
3. Security Master Checklist, 7 RBAC test scenarios, and non-Git encrypted backup strategy documented (`AC-SEC-01`).
4. 5-tier financial integrity and ₹0 cost register validated (`AC-FIN-01`).
5. Milestone roadmap (M0–M8), Tracker, Decision Log, Scratchpad, Owner Decision Register, and Master Implementation Prompt ready (`AC-PLN-01`).

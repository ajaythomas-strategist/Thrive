# THRIVE — Central Database Architecture & Infrastructure Assessment

**Document Status:** Planning Stage 04 (Prompt 04)  
**Product:** THRIVE by KVJ Analytics  
**Scope:** Independent KVJ Analytics Central Database (supporting THRIVE, Task Management, and future applications)  
**Primary References:**  
- [01-product-vision.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/01-product-vision.md)  
- [02-complete-business-requirements.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/02-complete-business-requirements.md)  
- [03-technical-architecture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/03-technical-architecture.md)

---

## 1. Executive Summary

Following the review of Prompts 01–03, KVJ Analytics has made a foundational architecture decision: **THRIVE will not share, connect to, or depend on the existing `UCT` database.** Instead, KVJ Analytics will establish a **new, independent Central Database** to serve:

1. **THRIVE** (Marketing, CRM, Sales & Business Development Platform).
2. **KVJ Analytics Task Management Application**.
3. **Future KVJ Analytics Applications**.

This document evaluates database hosting options under the **zero-additional-cost** objective, defines a multi-application schema architecture (`thrive`, `task_management`, `shared`), establishes a shared authentication model with strict application-level permission isolation, documents conceptual database requirements for THRIVE and Task Management, and classifies all infrastructure facts and unknowns requiring verification prior to implementation.

---

## 2. New Central Database Decision

### 2.1 Strategic Rationale
- **Complete Independence from `UCT`:** Eliminates operational coupling, resource contention, and accidental cross-contamination with the `UCT` application and database.
- **Centralised Multi-App Foundation:** Avoids duplicating core PostgreSQL, authentication, backup, and security administration across THRIVE, Task Management, and future internal tools.
- **Controlled Data Separation:** Shares underlying database infrastructure while enforcing strict schema, role, privilege, and Row Level Security (RLS) boundaries between applications.

### 2.2 Core Architectural Mandates
- Zero connection, dependency, or modification to the existing `UCT` database or project.
- Dedicated schema per application (`thrive`, `task_management`, future schemas).
- Minimal `shared` schema strictly for genuine cross-app identity/audit primitives if needed.
- Independent application roles and permissions (e.g., THRIVE Super Admin ≠ Task Management Super Admin).
- No SQL DDL, project creation, or live database connection in this planning stage.

---

## 3. Database Hosting Comparison

Three hosting options are evaluated against KVJ Analytics' technical, security, and zero-cost criteria:

- **Option A:** New dedicated **Supabase Project** for the KVJ Analytics Central Database.
- **Option B:** Alternative managed/free-tier **PostgreSQL Host** (e.g., Neon, Render Postgres, or self-managed PostgreSQL on existing VPS/hosting) paired with separate auth.
- **Option C:** Existing non-UCT infrastructure (if KVJ Analytics already owns an unused PostgreSQL/VPS resource).

| Criterion | Option A: New Dedicated Supabase Project | Option B: Alternative Managed PostgreSQL (e.g., Neon / VPS) | Option C: Existing Non-UCT Infrastructure |
| :--- | :--- | :--- | :--- |
| **Initial Additional Cost** | **$0 if a free-tier project slot is available**; ~$25/mo (Pro) if existing Supabase org already uses its free project limit. | $0 on free tiers (e.g., Neon free tier) or $0 if hosted on an existing paid VPS; otherwise paid. | $0 if an unused server/DB exists; **unverified**. |
| **Free-Tier Limitations** | Free tier has strict limits on DB size, egress, storage, MAUs, pause-on-inactivity (7 days), and max free projects per org (typically 2). | Free tiers impose compute-hour caps, storage caps, or auto-suspend cold starts; self-hosted VPS requires manual ops. | Depends entirely on existing hardware/plan limits. |
| **PostgreSQL Capabilities** | Full PostgreSQL with schemas, RLS, `pg_cron` (plan-dependent), extensions. | Full PostgreSQL; extension availability varies by provider. | Depends on installed PostgreSQL version. |
| **Authentication Capabilities** | Built-in Supabase Auth (`auth.users`, JWT, OAuth, password reset) integrated with RLS. | Requires building or integrating separate auth (e.g., Auth.js/Lucia/Keycloak). | Requires separate auth implementation. |
| **Storage** | Built-in Supabase Storage (S3-compatible) with RLS policies. | Requires separate object storage (e.g., R2/S3/local disk). | Local disk or separate object storage. |
| **Database Connections** | Built-in Supavisor/PgBouncer connection pooling. | Varies (Neon has pooler; self-hosted needs PgBouncer setup). | Manual PgBouncer setup if self-hosted. |
| **API Availability** | PostgREST auto-API + Edge Functions + direct Postgres connection. | Direct Postgres / Prisma / Drizzle; no built-in Edge Functions. | Direct Postgres; custom API layer required. |
| **Backup & Recovery** | Automated daily backups on Pro; limited/manual export on Free tier. | Point-in-time/branching on Neon (limited on free); manual `pg_dump` on VPS. | Manual `pg_dump` / snapshot scripts required. |
| **Security** | Mature TLS, RLS, Vault/secrets, network controls. | Strong on managed cloud; high operational burden if self-hosted. | Depends on owner's server hardening. |
| **Scalability** | Smooth vertical upgrade path when revenue justifies Pro/Team. | Good serverless scaling (Neon) or VPS resize. | Bound by existing server capacity. |
| **Multi-App Support** | Excellent: multi-schema + shared Auth + per-app RLS. | Good for DB schemas; auth must be wired manually per app. | Possible, but higher setup effort. |
| **Operational Complexity** | **Low** — unified DB, Auth, Storage, and Pooling. | **Medium–High** — separate Auth, Storage, and Pooling. | **High** — manual maintenance, patching, backups. |

---

## 4. Recommended Hosting Architecture

**Recommendation:** **Option A — A new, dedicated Supabase Project** for the KVJ Analytics Central Database, **contingent on verifying free-tier project slot availability** in the owner's Supabase organisation (or creating an approved free-tier organisation if permitted by Supabase terms).

### Why Option A is Most Practical
1. **Unified Stack:** Provides PostgreSQL, Auth, Storage, Connection Pooling, and Edge Functions in one place, directly matching Prompt 03's Next.js BFF + Supabase architecture.
2. **Lowest Operational Overhead:** Eliminates maintaining separate auth servers, PgBouncer instances, and object storage services for a small team.
3. **Clear Cost Guardrail:** If a free project slot is available, initial additional cost is **$0**. If the existing Supabase organisation has already reached its free project limit (typically 2 active free projects), creating a new project under that org would trigger a **Pro plan cost**—in which case **no project should be created** until the owner explicitly approves the cost or provides an alternative free slot/PostgreSQL host (Option B/C).

---

## 5. Schema Architecture

### 5.1 Conceptual Schema Layout
| Schema | Owner | Purpose | Cross-Schema Access |
| :--- | :--- | :--- | :--- |
| **`auth`** *(Supabase-managed)* | Central Identity | Stores core user accounts, credentials, and JWT identity (`auth.uid()`). | Read-only reference (`user_id` UUID) by `thrive` and `task_management` via controlled views/FKs. |
| **`shared`** *(Minimal)* | Platform / Central Admin | Minimal cross-app user profile basics (display name, global active status) and central app registry. | Read-only for authenticated apps; write restricted to Central Admin / BFF service. |
| **`thrive`** | THRIVE Application | All Marketing, CRM, Training BD, Project BD, Sales, Email, Landing Pages, Creative, and Revenue data. | **Strictly isolated.** `task_management` has **zero** grants on `thrive`. |
| **`task_management`** | Task Management App | All Task Management entities, projects, assignments, and task statuses. | **Strictly isolated.** `thrive` has **zero** grants on `task_management`. |
| **`<future_app>`** | Future KVJ Apps | Onboarded in isolated schemas following the same pattern. | **Zero** cross-schema access by default. |

### 5.2 Governance, Naming, Migrations & RLS
- **Naming Conventions:** Lowercase `snake_case` for schemas, tables, columns, indexes (`idx_<table >_<cols>`), and policies (`pol_<table>_<action>`).
- **Schema Access Permissions:** Each application backend connects with least-privilege database roles (or user-scoped JWTs + RLS) where THRIVE roles have `USAGE` only on `thrive` and `shared` (read), and Task Management roles have `USAGE` only on `task_management` and `shared` (read).
- **Cross-Schema Restrictions:** Direct cross-schema joins between `thrive` and `task_management` are **prohibited**. Any future integration (e.g., creating a delivery task when a THRIVE deal is won) must occur through explicit, versioned **API/event contracts**, never direct table reads across schemas.
- **Migration Strategy:** Separate, version-controlled migration folders per schema (`migrations/shared/`, `migrations/thrive/`, `migrations/task_management/`) so each app's schema evolves independently without breaking others.
- **RLS & Audit Strategy:** RLS enabled on every table in `thrive` and `task_management`. Every schema maintains its own immutable audit log table for domain actions.

---

## 6. THRIVE Database Requirements

Aligned with [02-complete-business-requirements.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/02-complete-business-requirements.md), the `thrive` schema must support (conceptually, without SQL/DDL):

1. **Users & Permissions:** Application-level user profiles (`thrive` status, division, team), roles (Super Admin, CEO/Management, Marketing, Sales, Training BD, Project BD), and granular module/scope permissions.
2. **Organisations & Departments:** Corporate, college, institutional, and other organisations with type, industry, location, owner, and child department records.
3. **Contacts:** Contact persons linked to organisations/departments with designation, email/phone, handles, opt-out flags, and duplicate-detection keys.
4. **Leads & Lead Sources:** Lead records with source taxonomy, campaign attribution, qualification status, owner, and conversion linkage.
5. **Campaigns & Ad Records:** Marketing campaigns (type, division, dates, status) and manual advertising/social channel records (UTM tracking, manual budget/spend).
6. **Opportunities:** Division-specific commercial opportunities (`Training BD` vs. `Project BD`), service/programme sub-type, client requirements, stage, probability, expected revenue, and Won/Lost outcome + Lost Reason.
7. **Proposals:** Versioned proposals/quotations linked to opportunities with quoted value, validity, and status.
8. **Activities & Follow-ups:** Calls, meetings, emails, notes, and scheduled follow-ups with due dates, reminders, completion outcome notes, and polymorphic entity links.
9. **Email Integration Records:** Per-user OAuth `email_accounts` (AES-256-GCM encrypted tokens, **strictly owner-only RLS**), `email_templates`, and CRM-logged `email_records`.
10. **Landing Pages & Form Submissions:** Versioned HTML/CSS/JS pages (`Draft`/`Published`/`Unpublished`), CRM field mappings, and audited `form_submissions`.
11. **Creative Assets:** HTML/CSS/SVG creative templates, brand asset references (official KVJ logo), and user-uploaded image metadata.
12. **Telegram Records:** Bot chat bindings, notification logs, and Mini App session links.
13. **Revenue Records:** Actual won revenue derived from `Closed Won` opportunities, indexed by division, owner, currency, and close date.
14. **Background Jobs & Audit Logs:** `background_jobs` (idempotency keys, retries, backoff) and immutable `audit_logs`.

---

## 7. Task Management Database Requirements

The **Task Management Application** remains a separate application with its own codebase and UI. Its Central Database requirements are strictly limited to:

- **Independent Schema (`task_management`):** All task boards, tasks, subtasks, priorities, statuses, and comments reside exclusively in `task_management`.
- **Independent Application Permissions:** Task Management defines its own roles and permissions (e.g., Task Admin, Manager, Member), completely independent of THRIVE roles.
- **User Identity Relationship:** References the central user UUID from `auth.users` / `shared` user profile, with its own `task_management` membership/active flag.
- **Task Data Ownership & Isolation:** RLS policies in `task_management` govern task visibility and ownership; `thrive` has **zero** direct read/write access to `task_management` tables.
- **Future Integration Possibilities:** If a future phase connects THRIVE (`Closed Won` Project) to Task Management (project kickoff), it will do so via an explicit API webhook or event contract—never via shared tables.

---

## 8. Shared Authentication Strategy

### 8.1 Recommended Architecture: Central Identity + Per-App Authorisation
- **Single Central Identity Provider (`auth.users`):** One email/password (or SSO) login per KVJ Analytics team member in the Central Database's `auth` schema, enabling optional Single Sign-On (SSO) across THRIVE and Task Management.
- **Independent Application Authorisation:** Each application maintains its own user-membership, active/deactivated status, roles, and permissions inside its own schema (`thrive` vs. `task_management`).
- **Strict Permission Boundaries:**
  - A **THRIVE Super Admin** does **not** automatically gain access or admin rights in Task Management.
  - A **Task Management Admin** has **zero** access to THRIVE CRM, leads, or revenue data.
  - Deactivating a user in THRIVE revokes their THRIVE access immediately without necessarily breaking their Task Management access (unless globally deactivated in `auth`/`shared`).
- **Why Safest & Simplest:** Employees manage one set of credentials (stronger password hygiene, easy onboarding/offboarding), while each application remains completely compartmentalised.

---

## 9. Security and Data Isolation

Placing applications in separate PostgreSQL schemas (`thrive` vs. `task_management`) **does not by itself guarantee security**. Defence-in-depth requires five layers:

1. **PostgreSQL Role & Grant Isolation:** Application DB roles receive `USAGE` and table grants **only** on their own schema (`thrive` or `task_management`) and read-only on `shared`.
2. **Supabase API (PostgREST) Exposure Control:** Only explicitly permitted schemas are exposed, and `service_role` keys are **never** exposed to client browsers or public landing pages.
3. **Mandatory Row Level Security (RLS):** Every table in `thrive` and `task_management` enforces RLS checking `auth.uid()` plus application-specific role/ownership/division rules.
4. **Private Mailbox Isolation:** `thrive` OAuth tokens and private email sync records enforce `owner_user_id = auth.uid()`, blocking even THRIVE Super Admins from reading another user's private mailbox.
5. **Auditability:** All cross-app identity changes, role grants, and sensitive exports are written to immutable audit logs.

---

## 10. Infrastructure and Cost Assessment

All infrastructure parameters are strictly classified below—**no details are invented**:

| Item | Current Status | Classification | Notes / Action Needed |
| :--- | :--- | :--- | :--- |
| **Independence from `UCT` DB** | Confirmed | **Confirmed** | THRIVE & Task Management will use a new Central Database, not `UCT`. |
| **Zero Additional Cost Target (v1)** | Confirmed | **Confirmed** | Paid upgrades require explicit owner/Admin approval. |
| **New Supabase Project Slot Availability** | Unknown | **Requires verification** | Supabase Free tier typically limits orgs to 2 free projects; check if a free slot exists. |
| **Supabase Plan & Quotas (DB size, storage, egress, MAUs, Edge Functions)** | Unknown | **Requires verification** | Inspect target Supabase project/org tier before provisioning. |
| **Connection Limits & Pooling** | Assumed Supavisor available | **Assumed / Requires verification** | Verify max direct & pooled connections on the chosen tier. |
| **Automated Backup & PITR Capabilities** | Free tier lacks automated daily backups/PITR | **Requires verification** | Free tier requires scheduled external `pg_dump` or Pro plan for automated backups. |
| **Database Region** | Unknown | **Requires user input** | Owner to confirm preferred region (e.g., `ap-south-1` Mumbai for India/INR). |
| **Existing Web Hosting Capabilities** | Unknown | **Requires verification** | Verify Next.js SSR support, cron support, and subdomain capability for landing pages. |
| **Custom Domain & SSL Requirements** | Unknown | **Requires user input** | Confirm main app domain (e.g., `thrive.kvjanalytics...`) and isolated landing page subdomain. |
| **Initial Super Admin Email** | Not yet provided | **Requires user input** | Owner to supply prior to deployment. |
| **Official KVJ Analytics Logo** | Not yet in workspace | **Requires user input** | Owner to place official logo asset in project folder. |
| **Estimated 12-Month Growth Limits** | Unknown | **Requires user input** | Estimate team size, monthly leads, and image storage volume for capacity planning. |

---

## 11. Migration and Backup Strategy

- **Independent Schema Migrations:** Each application (`shared`, `thrive`, `task_management`) uses version-controlled SQL migration scripts (e.g., Supabase CLI migrations) with forward-only version tags and documented rollback scripts.
- **Centralised Backup Strategy:**
  - *If on Supabase Pro (only if approved later):* Automated daily backups + Point-in-Time Recovery (PITR).
  - *If on Supabase Free Tier (v1 zero-cost):* Scheduled automated `pg_dump` exports (per schema and full DB) stored securely outside the DB (e.g., encrypted private Git/artifact/storage) to protect against data loss.
- **Rollback Strategy:** Pre-migration schema snapshots, backward-compatible column additions before destructive drops, and tested restore procedures in a non-production environment.

---

## 12. Future Application Expansion

New KVJ Analytics applications (e.g., LMS, Client Portal, Invoicing) can join the Central Database without affecting THRIVE or Task Management by following a standard onboarding protocol:

1. **New Schema Provisioning:** Create `<app_name>` schema with its own dedicated DB role and zero grants on `thrive` or `task_management`.
2. **Shared Identity Binding:** Authenticate via `auth.users` / `shared` UUID, while storing `<app_name>`-specific roles and active flags inside `<app_name>`.
3. **Versioned Migrations & APIs:** Maintain independent migration history and versioned API endpoints (`/api/<app_name>/v1/...`).
4. **Cross-Application Integration Rules:** Any data exchange between apps (e.g., THRIVE → Task Management) must use authenticated APIs, webhooks, or an explicit `shared` event/outbox contract—**never** ad-hoc cross-schema table queries.

---

## 13. Architecture Diagrams

### 13.1 KVJ Analytics Central Database Architecture
```mermaid
flowchart TB
    subgraph Apps["KVJ Analytics Applications (Separate Codebases & UIs)"]
        ThriveApp["THRIVE (Next.js App + BFF)"]
        TaskApp["Task Management App"]
        FutureApp["Future KVJ Apps"]
    end

    subgraph CentralDB["New Independent Central Database (Supabase PostgreSQL)"]
        AuthSchema["auth Schema (Central Identity)"]
        SharedSchema["shared Schema (Minimal Profile & Registry)"]
        ThriveSchema["thrive Schema (CRM, BD, Sales, Marketing, RLS)"]
        TaskSchema["task_management Schema (Tasks, Boards, RLS)"]
        FutureSchema["future_app Schema (Isolated, RLS)"]
    end

    UCT["Existing UCT Database (Completely Separate - Untouched)"]

    ThriveApp --> AuthSchema
    ThriveApp --> SharedSchema
    ThriveApp --> ThriveSchema
    TaskApp --> AuthSchema
    TaskApp --> SharedSchema
    TaskApp --> TaskSchema
    FutureApp --> AuthSchema
    FutureApp --> FutureSchema
```

### 13.2 Application-Level Schema Isolation
```mermaid
flowchart LR
    ThriveRole["THRIVE App / DB Role"] -->|"USAGE + CRUD + RLS"| ThriveSchema["thrive Schema"]
    ThriveRole -->|"Read-Only"| SharedSchema["shared Schema"]
    ThriveRole -.->|"DENIED (Zero Grants)"| TaskSchema["task_management Schema"]

    TaskRole["Task Mgmt App / DB Role"] -->|"USAGE + CRUD + RLS"| TaskSchema
    TaskRole -->|"Read-Only"| SharedSchema
    TaskRole -.->|"DENIED (Zero Grants)"| ThriveSchema
```

### 13.3 Shared Authentication Architecture
```mermaid
sequenceDiagram
    participant U as KVJ Team Member
    participant Auth as Central Auth (auth.users)
    participant T as THRIVE BFF + thrive.users
    participant TM as Task Mgmt + task_management.users

    U->>Auth: Sign In (Single Identity)
    Auth-->>U: Signed JWT (user_id)
    U->>T: Access THRIVE with JWT
    T->>T: Check thrive.users active status & THRIVE Role
    T-->>U: Grant THRIVE Access (or 403 if not enrolled)
    U->>TM: Access Task Management with JWT
    TM->>TM: Check task_management.users active status & Task Role
    TM-->>U: Grant Task Access (Independent of THRIVE Role)
```

### 13.4 Application-to-Database Access Flow
```mermaid
flowchart TD
    Req["User Request (JWT / Cookie)"] --> BFF["App BFF / API Layer"]
    BFF --> Validate["Zod Validation + App RBAC Check"]
    Validate -->|"Authorised"| Pool["Connection Pooler (Supavisor)"]
    Pool -->|"Set JWT Context"| RLS["PostgreSQL RLS Policy Check"]
    RLS -->|"Scoped to Schema & Owner/Division"| Data["Return Scoped Rows"]
    Validate -->|"Unauthorised"| Reject["403 Forbidden + Audit Log"]
```

### 13.5 Future Application Expansion
```mermaid
flowchart LR
    Onboard["1. Create New Schema + Dedicated Role"] --> AuthBind["2. Link to Central auth.users UUID"]
    AuthBind --> RLS["3. Enable RLS & App-Specific Roles"]
    RLS --> API["4. Expose Versioned App API"]
    API --> Event["5. Optional Cross-App Sync via Explicit API/Webhook Only"]
```

---

## 14. Risks and Dependencies

| Risk / Dependency | Impact | Mitigation |
| :--- | :--- | :--- |
| **Supabase Free-Tier 2-Project Limit** | If KVJ's Supabase org already has 2 active free projects (e.g., `UCT` + another), creating a new project may require a paid Pro plan. | Verify Supabase org project count first; do not auto-purchase; evaluate separate org or free Postgres (Option B) if needed. |
| **Free-Tier Auto-Pause (7-Day Inactivity)** | Supabase Free projects pause after 7 days of no activity, causing cold-start failures. | Active daily team use or a lightweight health-check ping prevents pausing; document behaviour. |
| **Free-Tier Backup Limitations** | Automated daily backups/PITR are not included on Supabase Free tier. | Implement scheduled external `pg_dump` backups until Pro tier is approved. |
| **Shared Compute/IO Between THRIVE & Task Mgmt** | Heavy reporting queries in one app could slow the other. | Enforce pagination, composite indexes, and query timeouts per app role. |

---

## 15. Unresolved Questions

1. **Supabase Organisation Status:** Does the owner's Supabase account have an available free-tier project slot, or are 2 free projects already in use?
2. **Preferred Database Region:** Which cloud region (e.g., Mumbai `ap-south-1` or Singapore `ap-southeast-1`) should host the Central Database?
3. **Existing Hosting Provider:** What hosting platform will run THRIVE's Next.js app, and does it support a separate subdomain for isolated landing pages?
4. **Backup Storage Location:** If launching on Supabase Free tier, where should automated `pg_dump` backups be stored at zero cost?
5. **Task Management Readiness:** Is the Task Management application already built (needing migration to the Central Database) or planned alongside/after THRIVE?
6. **Admin Email & Official Logo:** When will the initial Super Admin email and official KVJ Analytics logo be supplied?

---

## 16. Final Recommendation

Establish a **new, independent Central Database** completely separate from `UCT`, using **Option A (a dedicated Supabase Project)** if a free-tier project slot is available (or an approved zero-cost PostgreSQL alternative if the free project limit is already reached).

Structure the Central Database with **strictly isolated application schemas** (`thrive`, `task_management`, and future schemas), a **minimal `shared` schema**, **centralised authentication (`auth.users`) with independent per-application roles and RLS**, and **explicit API-only boundaries** between applications. Proceed to implementation only after verifying the Supabase project slot, hosting capabilities, region, and owner inputs listed in Section 15.

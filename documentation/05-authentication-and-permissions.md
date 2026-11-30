# THRIVE — Authentication, Multi-User Architecture & Role-Based Access Control

**Document Status:** Planning Stage 05 (Prompt 05)  
**Product:** THRIVE by KVJ Analytics  
**Scope:** Central Identity Integration, THRIVE Authentication, Multi-User Lifecycle, Granular RBAC, Ownership Visibility, and Mailbox Privacy  
**Primary References:**  
- [01-product-vision.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/01-product-vision.md)  
- [02-complete-business-requirements.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/02-complete-business-requirements.md)  
- [03-technical-architecture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/03-technical-architecture.md)  
- [04-central-database-architecture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/04-central-database-architecture.md)

---

## 1. Executive Summary

This document defines the complete **Authentication, Multi-User Lifecycle, and Role-Based Access Control (RBAC)** architecture for **THRIVE by KVJ Analytics**. It builds directly on the Central Database architecture ([04-central-database-architecture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/04-central-database-architecture.md)), where a new, independent Supabase project provides shared central identity (`auth.users` and minimal `shared` registry) while keeping **THRIVE (`thrive` schema)** and **Task Management (`task_management` schema)** completely isolated—and leaving the legacy `UCT` database untouched.

Key security guarantees established in this design:
- **No Open Public Signup:** Access to THRIVE is strictly invitation-only or Admin-approved.
- **No Hardcoded Admin:** The initial Super Admin email is supplied by the owner during secure bootstrap—never invented or hardcoded.
- **Dual Enforcement:** Every sensitive action is checked at both the server-side BFF API layer and PostgreSQL Row Level Security (RLS) in the `thrive` schema.
- **Application-Specific Roles:** A THRIVE Super Admin has zero automatic privileges in Task Management, and vice versa.
- **Strict Mailbox Privacy:** Super Admin privileges are separated from private Gmail/Outlook mailbox access; even a Super Admin cannot read another user's private emails without explicit, audited delegation.

---

## 2. Authentication Architecture

THRIVE uses **Supabase Auth** in the new KVJ Analytics Central Database as its central identity provider, integrated with Next.js server-side session handling (SSR cookies).

### 2.1 Core Authentication Flows & Controls
- **Invitation-Only Registration:** Public self-registration is disabled for THRIVE. Even if a user exists in `auth.users` (e.g., via Task Management), they cannot access THRIVE unless an authorised THRIVE Super Admin has provisioned an active membership record in `thrive`.
- **Login & Logout:** Email/password authentication via server-mediated auth endpoints. Logout invalidates the session cookies and revokes the current refresh token.
- **Email Verification:** Mandatory before first activation. Invited users must verify their email via a time-limited, single-use token link.
- **Password Reset:** Self-service "Forgot Password" issues a short-lived, single-use reset link to the verified email. Password reset invalidates all prior active sessions.
- **Session Management & Expiry:**
  - Short-lived JWT access tokens (e.g., 15–60 minutes) paired with rotating refresh tokens stored in `HttpOnly`, `Secure`, `SameSite=Lax` cookies.
  - Configurable idle timeout and absolute session lifetime; re-authentication required for sensitive security changes (e.g., changing password, revoking OAuth).
- **Password Security:** Minimum length (e.g., 12+ characters) and complexity/breach-check enforcement via Supabase Auth policy; passwords hashed by Supabase Auth (bcrypt/argon2) and never stored in `thrive`.
- **Login Error Handling:** Generic error messages (e.g., *"Invalid email or password"*) to prevent account enumeration; detailed failure reasons logged server-side only.
- **Concurrent Sessions:** Permitted across devices (e.g., desktop + mobile/Telegram Mini App) up to a sensible limit, with a "Sign out all devices" capability and immediate global revocation upon deactivation.
- **Account Activation & Deactivation:** Checked on every authenticated request against `thrive` user status (`Active`, `Invited`, `Suspended`, `Deactivated`), not just JWT validity.
- **Optional Future SSO:** Architecture accommodates future Google/Microsoft Workspace OIDC/SAML SSO via Supabase Auth without changing `thrive` RBAC tables.

---

## 3. User Roles

THRIVE defines six core business roles. Users are assigned one primary role (with optional division/team context):

| Role | Responsibilities | Access Boundaries |
| :--- | :--- | :--- |
| **1. Super Admin** | System configuration, user/role provisioning, paid-feature gating, audit log review, system-wide data governance. | Full access to THRIVE modules & settings, **excluding** private user Gmail/Outlook mailboxes. Zero automatic access to Task Management. |
| **2. CEO / Management** | Executive oversight of pipeline health, division revenue, campaign ROI, team performance, and audit summaries. | Read/Report access across all THRIVE divisions and CRM records. No destructive admin mutations or private mailbox access. |
| **3. Marketing Team** | Campaign planning, promotional creatives, landing pages, email marketing/newsletters, lead capture, and marketing analytics. | Full control over Marketing, Campaigns, Landing Pages, Creative Studio, and Lead Sources; read/create CRM Contacts/Leads; summary view of Sales/BD conversions. |
| **4. Sales Team** | Lead qualification, sales pipeline progression, enquiries, proposals, negotiation, deal closure, and sales outreach. | Full access to owned/team Leads, Contacts, Organisations, Sales Pipeline, Proposals, and Follow-ups; restricted from division-locked Training/Project BD records unless assigned. |
| **5. Training BD Team** | College, institutional, corporate, and online training opportunities, requirements, training proposals, and follow-ups. | Full access to Training BD pipeline and owned/division CRM records; **zero access** to Project BD opportunities/financials. |
| **6. Project BD Team** | Data Analytics, BI, Excel/Process Automation, Software, and Tech Consulting opportunities, proposals, and follow-ups. | Full access to Project BD pipeline and owned/division CRM records; **zero access** to Training BD opportunities/financials. |

---

## 4. Permission Model

### 4.1 Granular Permission Types
1. **`View` (V):** Read records/dashboards within assigned scope.
2. **`Create` (C):** Create new records.
3. **`Edit` (E):** Modify existing records within scope.
4. **`Delete` (D):** Soft-delete or permanently archive records (heavily restricted).
5. **`Assign` (A):** Reassign ownership of leads, contacts, opportunities, or follow-ups.
6. **`Export` (Ex):** Download CSV/reports.
7. **`Import` (Im):** Bulk upload CSV records (with duplicate checks).
8. **`Approve` (Ap):** Approve proposals, published assets, deal reopens, or feature activations.
9. **`Manage` (M):** Administer module lifecycle (e.g., publish/unpublish landing pages, manage users).
10. **`Configure` (Cf):** Modify system-wide settings, integrations, pipelines, and feature flags.

### 4.2 Scope Qualifiers
Every permission is paired with a data-visibility scope:
- **`All`:** All THRIVE records across the company.
- **`Div` (Division):** Records belonging to the user's division (`Training BD` or `Project BD`).
- **`Team`:** Records owned by members of the user's assigned team.
- **`Own`:** Records created by or assigned to the user (`owner_id = user_id`).
- **`Pub` (Published):** Approved/published shared templates or campaigns.

---

## 5. Role × Module × Permission Matrix

Codes: `V`=View, `C`=Create, `E`=Edit, `D`=Delete, `A`=Assign, `Ex`=Export, `Im`=Import, `Ap`=Approve, `M`=Manage, `Cf`=Configure.  
*(Note: Super Admin `Email` access covers integration settings/health only—never private mailbox content.)*

| Module | Super Admin | CEO / Management | Marketing Team | Sales Team | Training BD Team | Project BD Team |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Dashboard** | V (All), Cf | V (All) | V (Mktg) | V (Sales) | V (Training) | V (Project) |
| **CRM (Overview)** | V, C, E, D, A, Ex, Im (All) | V, Ex (All) | V, C, E (All) | V, C, E, A (Own/Team) | V, C, E (Own/Div) | V, C, E (Own/Div) |
| **Organisations** | V, C, E, D, A, Ex, Im (All) | V, Ex (All) | V, C, E, Im (All) | V, C, E, A (Own/Team) | V, C, E (Own/Div) | V, C, E (Own/Div) |
| **Departments** | V, C, E, D (All) | V (All) | V, C, E (All) | V, C, E (Own/Team) | V, C, E (Own/Div) | V, C, E (Own/Div) |
| **Contacts** | V, C, E, D, A, Ex, Im (All) | V, Ex (All) | V, C, E, Im (All) | V, C, E, A (Own/Team) | V, C, E (Own/Div) | V, C, E (Own/Div) |
| **Leads** | V, C, E, D, A, Ex, Im (All) | V, Ex (All) | V, C, E, A, Im (All) | V, C, E, A (Own/Team) | V, C, E, A (Own/Div) | V, C, E, A (Own/Div) |
| **Marketing** | V, C, E, D, M, Cf (All) | V, Ex (All) | V, C, E, D, M (All) | V (Pub) | V (Pub) | V (Pub) |
| **Campaigns** | V, C, E, D, A, M (All) | V, Ex (All) | V, C, E, D, A, M (All) | V (Active) | V (Active) | V (Active) |
| **Sales Pipeline** | V, C, E, D, A, Ap, Cf (All) | V, Ex (All) | V (Attributed) | V, C, E, A (Own/Team) | V, C, E (Own/Div) | V, C, E (Own/Div) |
| **Training BD** | V, C, E, D, A, Ap, Cf (All) | V, Ex (All) | V (Summary) | V, C, E (If Assigned) | V, C, E, A (Div) | None |
| **Project BD** | V, C, E, D, A, Ap, Cf (All) | V, Ex (All) | V (Summary) | V, C, E (If Assigned) | None | V, C, E, A (Div) |
| **Proposals** | V, C, E, D, Ap (All) | V, Ex (All) | None | V, C, E (Own/Team) | V, C, E (Own/Div) | V, C, E (Own/Div) |
| **Email (Mailbox)** | Cf (System only; **no** private read) | V (CRM Logs only) | V, C (Own + Campaigns) | V, C (Own + CRM Logs) | V, C (Own + CRM Logs) | V, C (Own + CRM Logs) |
| **Email Templates** | V, C, E, D, Ap (All) | V (Pub) | V, C, E, D, M (All) | V (Pub), C (Own) | V (Pub), C (Own) | V (Pub), C (Own) |
| **Landing Pages** | V, C, E, D, M, Cf (All) | V (All) | V, C, E, D, M (All) | V (Pub) | V (Pub) | V (Pub) |
| **Creative Studio** | V, C, E, D, Ap (All) | V (Pub) | V, C, E, D, M (All) | V (Pub) | V (Pub) | V (Pub) |
| **Telegram** | V, M, Cf (All) | V (Summary) | V, C (Own) | V, C (Own) | V, C (Own) | V, C (Own) |
| **WhatsApp Links** | V, Cf | V | V, C (Own) | V, C (Own) | V, C (Own) | V, C (Own) |
| **Follow-ups** | V, C, E, D, A (All) | V (All) | V, C, E (Own/Team) | V, C, E, A (Own/Team) | V, C, E, A (Own/Div) | V, C, E, A (Own/Div) |
| **Activities** | V, C, E, D (All) | V (All) | V, C, E (Own/Team) | V, C, E (Own/Team) | V, C, E (Own/Div) | V, C, E (Own/Div) |
| **Revenue** | V, Ex, Ap, Cf (All) | V, Ex (All) | V (Campaign ROI) | V (Own/Team) | V (Training Div) | V (Project Div) |
| **Reports** | V, Ex, Cf (All) | V, Ex (All) | V, Ex (Mktg/Conv) | V, Ex (Sales/Own) | V, Ex (Training BD) | V, Ex (Project BD) |
| **User Management** | V, C, E, D, M (All) | V (Summary) | None | None | None | None |
| **System Settings** | V, E, Cf (All) | V (Read-only) | None | None | None | None |
| **Audit Logs** | V, Ex (All) | V (Summary) | None | None | None | None |

---

## 6. Record Ownership and Visibility

To balance collaboration with commercial confidentiality without overcomplicating permissions:

1. **Ownership Hierarchy:** Every Lead, Contact, Organisation, Opportunity, and Follow-up has an `owner_id` (and optional `team_id` / `division`).
2. **Division Isolation:**
   - **Training BD** records are visible only to Training BD, CEO/Management, and Super Admin (plus Sales only if explicitly assigned).
   - **Project BD** records are visible only to Project BD, CEO/Management, and Super Admin (plus Sales only if explicitly assigned).
3. **Configurable Team/Division Visibility:** A Super Admin setting (`division_visibility_mode`: `Own Only` vs. `Same Division/Team Read`) allows KVJ Analytics to toggle whether executives within a division can view each other's records or only their own, without changing the core RBAC architecture.
4. **CEO / Management Oversight:** Grants company-wide read & export visibility across CRM, Pipelines, and Revenue while keeping personal email inboxes private.

---

## 7. User Lifecycle

1. **Creation / Invitation:** Super Admin creates a THRIVE user record with target email, Role, Division, and Team, triggering an invitation email via Supabase Auth.
2. **Identity Verification:** User clicks the single-use verification link, sets a compliant password, and verifies their email.
3. **Activation:** User status transitions from `Invited` → `Active`; default THRIVE profile is enabled.
4. **Role & Division Access:** Upon login, BFF & RLS resolve the user's active role and scope.
5. **Role/Permission Update:** Super Admin updates role/division; change takes effect on next request (and is logged in `audit_logs`).
6. **Suspension / Deactivation:** Super Admin sets status to `Suspended` or `Deactivated`. Active sessions/JWTs are immediately rejected at the BFF/RLS layer, and any connected Gmail/Outlook OAuth tokens are disabled/revoked.
7. **Ownership Transfer:** Before or during offboarding, Super Admin bulk-reassigns the user's open Leads, Opportunities, Contacts, and Follow-ups to another active owner, preserving historical audit attribution.
8. **Reactivation:** Super Admin can reactivate a `Suspended`/`Deactivated` account, requiring fresh login verification.

---

## 8. Central Identity Architecture

The Central Database supports multiple KVJ Analytics applications using a **Shared Identity, Isolated Authorisation** pattern:

- **`auth.users` (Central Identity):** Holds the single email, password hash, and `user_id` (UUID) for each employee.
- **`shared` Registry (Minimal):** Holds optional global display name and `is_globally_disabled` flag.
- **Application Membership (`thrive` vs. `task_management`):**
  - `thrive` maintains its own `thrive_users` (referencing `auth.users.id`), `thrive_roles`, and `thrive_permissions`.
  - `task_management` maintains its own independent user/role tables.
- **Strict Separation Guarantees:**
  - Being `Super Admin` in THRIVE grants **zero** access or roles in Task Management.
  - Deactivating a user in THRIVE blocks THRIVE access without deleting their `auth.users` identity or affecting their Task Management access.
  - A user who exists in `auth.users` for Task Management receives `403 Access Denied` in THRIVE unless explicitly provisioned in `thrive`.

---

## 9. Gmail/Outlook Privacy and Permissions

1. **Personal Mailbox Ownership:** Each user connects only their own Gmail or Outlook account via official OAuth 2.0. Raw passwords are never collected.
2. **Encrypted Token Storage:** Access and refresh tokens are encrypted server-side (AES-256-GCM) and stored in `thrive` with **owner-only RLS** (`owner_user_id = auth.uid()`).
3. **Inbox & Sent Visibility:**
   - A user's synced inbox/sent list is visible **only to that user**.
   - **CRM Communication History:** Emails explicitly sent via THRIVE or matched/logged to a CRM Contact/Opportunity are visible to authorised CRM viewers on that record's timeline.
4. **Super Admin Restriction:** Super Admin can view connection status (`Connected` / `Disconnected` / `Token Expired`) and configure OAuth app credentials, **never** another user's private mailbox content or tokens.
5. **Explicit Delegated Access (Future/Optional):** If a user ever grants delegated view access to a manager/teammate, it must require explicit user opt-in, time-bound or revocable consent, and every delegated view must be written to `audit_logs`.
6. **Disconnect & Revoke:** Users can disconnect their account at any time, immediately revoking the provider OAuth token and purging stored tokens from `thrive`.

---

## 10. Security Architecture

- **Server-Side Authorisation:** Every API route/Server Action validates the session JWT, checks `thrive` active status, verifies Role × Module × Permission, and checks record ownership before executing.
- **PostgreSQL RLS & Least Privilege:** Every `thrive` table has RLS enabled; database roles used by THRIVE have zero grants on `task_management` and zero connection to `UCT`.
- **CSRF & Cookie Security:** `HttpOnly`, `Secure`, `SameSite=Lax` cookies plus Origin/Referer checks on state-changing requests.
- **Rate Limiting & Login Abuse Protection:** Rate limits on login, password reset, invitation, and public form endpoints to mitigate brute-force and credential stuffing.
- **Permission Escalation Prevention:** Users cannot modify their own role, division, or `is_active` flag; only Super Admin can assign roles (and cannot elevate themselves into private mailboxes).
- **Immutable Audit Logging:** All logins, failed auth attempts, role changes, user deactivations, ownership transfers, bulk exports, and delegated access events are logged to `thrive.audit_logs`.

---

## 11. First Super Admin Initialisation

To prevent default/hardcoded credentials or unauthorised admin takeover:

1. **No Default Admin:** Zero pre-seeded or hardcoded admin emails exist in the codebase or migrations.
2. **Owner-Supplied Bootstrap:** During deployment setup, the owner supplies the initial Super Admin email via a secure server-only bootstrap configuration/environment variable.
3. **Secure Verification:** The owner signs up/verifies via Supabase Auth (or accepts the bootstrap invite) using that exact email.
4. **One-Time Promotion:** A protected, one-time server bootstrap routine verifies that **no Super Admin exists yet** in `thrive`, matches the verified `auth.users` email against the owner-supplied bootstrap email, and assigns the `Super Admin` role.
5. **Lockout After Init:** Once the first Super Admin is established, the bootstrap mechanism permanently disables itself; all subsequent users must be invited by an active Super Admin.

---

## 12. Workflow Diagrams

### 12.1 Login and Authentication
```mermaid
sequenceDiagram
    participant U as User
    participant UI as THRIVE UI
    participant BFF as Next.js BFF
    participant Auth as Central Supabase Auth
    participant DB as thrive Schema

    U->>UI: Enter Email & Password
    UI->>BFF: POST /api/auth/login
    BFF->>Auth: Verify Credentials
    Auth-->>BFF: JWT + Refresh Token (or Generic Error)
    BFF->>DB: Check thrive user status (Active?)
    DB-->>BFF: Active + Role + Division
    BFF-->>UI: Set HttpOnly Session Cookies + Redirect Dashboard
```

### 12.2 First Super Admin Initialisation
```mermaid
flowchart TD
    Env["Owner Supplies Initial Admin Email (Server Env)"] --> Verify["Owner Verifies Identity via Central Auth"]
    Verify --> Check{"Any Super Admin Exists in thrive?"}
    Check -->|"No & Email Matches Env"| Promote["Assign Super Admin Role + Audit Log"]
    Promote --> Lock["Disable Bootstrap Permanently"]
    Check -->|"Yes or Mismatch"| Reject["Reject Bootstrap Attempt + Log"]
```

### 12.3 User Invitation and Activation
```mermaid
flowchart LR
    Admin["Super Admin"] -->|"Invite Email + Role + Division"| Create["Create thrive Invited Record + Auth Invite"]
    Create --> Email["User Receives Verification Link"]
    Email --> SetPwd["User Verifies Email & Sets Password"]
    SetPwd --> Active["Status: Invited -> Active"]
    Active --> Access["User Accesses Authorised THRIVE Modules"]
```

### 12.4 Role and Permission Assignment
```mermaid
flowchart TD
    Admin["Super Admin"] --> Select["Select Active User"]
    Select --> Assign["Assign Role, Division & Team"]
    Assign --> Guard{"Self-Escalation or Mailbox Grant?"}
    Guard -->|"Yes"| Block["Block Action"]
    Guard -->|"No"| Save["Update thrive Role + Write Immutable Audit Log"]
    Save --> Enforce["Enforced Immediately on Next BFF & RLS Check"]
```

### 12.5 Record Access Authorisation
```mermaid
flowchart TD
    Req["API Request (e.g. GET /opportunities/:id)"] --> Session["Verify JWT & Active THRIVE User"]
    Session --> RBAC{"Role Has View Permission?"}
    RBAC -->|"No"| Deny403["403 Forbidden"]
    RBAC -->|"Yes"| Scope{"Check Division & Ownership Scope"}
    Scope -->|"CEO / Super Admin"| Allow["Return Record (via RLS)"]
    Scope -->|"Training BD vs Project BD"| DivCheck{"Matches User Division?"}
    DivCheck -->|"No"| Deny403
    DivCheck -->|"Yes"| OwnCheck{"Own / Team / Division Allowed?"}
    OwnCheck -->|"Yes"| Allow
    OwnCheck -->|"No"| Deny403
```

### 12.6 Application-Specific Identity Across Central Database
```mermaid
flowchart TB
    Central["Central Identity (auth.users: user_uuid)"] --> ThriveMem["thrive.users (Role: Super Admin, Active: true)"]
    Central --> TaskMem["task_management.users (Role: Member, Active: true)"]
    Central --> Unenrolled["Future App (Not Provisioned -> 403 Denied)"]
    ThriveMem -.->|"Zero Privilege Carryover"| TaskMem
```

### 12.7 Gmail / Outlook Private Mailbox Permission Handling
```mermaid
flowchart TD
    User["Authenticated User"] -->|"OAuth 2.0"| Token["Encrypted Token in thrive.email_accounts"]
    ReqInbox["Request Private Inbox"] --> OwnerCheck{"requester == owner_user_id?"}
    OwnerCheck -->|"Yes"| AllowMail["Decrypt & Fetch User Mailbox"]
    OwnerCheck -->|"No (Even Super Admin)"| DenyMail["403 Denied — Mailbox Private"]
    CRMView["View CRM Contact Timeline"] --> CRMCheck{"Authorised on Contact/Opp?"}
    CRMCheck -->|"Yes"| ShowLogged["Show Only Explicitly Logged CRM Emails"]
```

---

## 13. Acceptance Criteria

1. **AC-AUTH-01:** Uninvited or deactivated users cannot log into THRIVE, and public signup cannot grant THRIVE access.
2. **AC-AUTH-02:** Deactivating a user immediately blocks subsequent API/page requests even if an old JWT is presented.
3. **AC-RBAC-01:** Users cannot access modules or actions outside their Role × Module × Permission matrix (verified at API level, not just UI).
4. **AC-RBAC-02:** Direct URL/API tampering (e.g., requesting another division's Opportunity ID) returns `403 Forbidden` for Sales, Training BD, and Project BD users outside scope.
5. **AC-RBAC-03:** Training BD users cannot view Project BD opportunities, and Project BD users cannot view Training BD opportunities.
6. **AC-MAIL-01:** A Super Admin attempting to query another user's `email_accounts` or private mailbox endpoints is denied and audited.
7. **AC-CENT-01:** A THRIVE Super Admin has zero access/admin rights in `task_management`, and Task Management admins have zero access to `thrive`.
8. **AC-CENT-02:** Deactivating a user in `thrive` does not delete their `auth.users` central identity or break their `task_management` access.
9. **AC-AUDIT-01:** Every role change, user deactivation, ownership transfer, and failed privileged action is recorded in `thrive.audit_logs`.

---

## 14. Risks and Dependencies

| Risk / Dependency | Impact | Mitigation |
| :--- | :--- | :--- |
| **Supabase Auth Rate Limits (Free Tier)** | Built-in auth email sending on Supabase Free tier has strict hourly email limits (e.g., ~2–4 emails/hour for default SMTP). | Verify Supabase Auth SMTP limits; configure custom free SMTP (e.g., Gmail/workspace relay if approved) during implementation if invite volume requires it. |
| **Stale JWT on Deactivation** | A pure stateless JWT remains valid until expiry (~15–60 min) unless checked. | BFF middleware checks `thrive` user `status` (with short cache/DB check) on sensitive/stateful requests. |
| **Orphaned Records on Offboarding** | Deactivating a user without reassigning leads stalls follow-ups. | Enforce an offboarding reassignment prompt/workflow for Super Admin. |

---

## 15. Unresolved Questions

1. **Intra-Division Visibility Default:** Within Sales, Training BD, and Project BD, should executives default to seeing **only their own** records or **all records in their division**?
2. **Custom SMTP for Auth Emails:** Will Supabase's default auth email sender suffice for a small initial team, or should a free custom SMTP sender be configured during implementation?
3. **Session Timeout Preference:** What idle/absolute session duration (e.g., 8 hours vs. 7 days) does KVJ Analytics prefer for daily team use?
4. **Initial Super Admin Email:** To be supplied by the owner at implementation stage.

---

## 16. Final Recommendation

Implement **Central Supabase Auth (`auth.users`)** paired with **independent, schema-scoped `thrive` RBAC and RLS**. Keep public registration disabled, bootstrap the first Super Admin securely using an owner-supplied email with zero hardcoded defaults, enforce strict division isolation between Training BD and Project BD, and isolate private Gmail/Outlook mailboxes from Super Admin privileges.

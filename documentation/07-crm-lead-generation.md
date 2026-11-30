# THRIVE — CRM & Lead Generation Module

**Document Status:** Planning Stage 07 (Prompt 07)  
**Product:** THRIVE by KVJ Analytics  
**Module:** CRM & Lead Generation (`thrive` schema)  
**Primary References:**  
- [01-product-vision.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/01-product-vision.md)  
- [02-complete-business-requirements.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/02-complete-business-requirements.md)  
- [03-technical-architecture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/03-technical-architecture.md)  
- [04-central-database-architecture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/04-central-database-architecture.md)  
- [05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md)  
- [06-organisation-department-contact-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/06-organisation-department-contact-management.md)

---

## 1. Business Objectives

The **CRM & Lead Generation Module** is the commercial intake engine of **THRIVE by KVJ Analytics**. Its purpose is to capture enquiries from all marketing and outreach channels, link them cleanly to Organisation and Contact master records, qualify commercial potential, enforce clear ownership and timely follow-up, and convert qualified leads into **Sales / Business Development Opportunities**.

It directly supports revenue generation across all KVJ Analytics commercial lines:
- College and institutional training
- Corporate training
- Online training programmes
- Data Analytics and Business Intelligence projects
- Excel automation and business process automation
- Software products and solutions
- Technology consulting and other business projects

> **Scope Boundary:** This module handles only lead capture, qualification, and pre-opportunity commercial progression. It is **not** an LMS, training operations system, or general task management application. Full Opportunity management, Training BD, Project BD, and Follow-up workflows will be detailed in Prompts 20, 21, 22, and 23 respectively.

---

## 2. Functional Requirements

- **FR-LEAD-001:** Create Leads manually or via automated intake (website/landing-page forms, Telegram, email/WhatsApp workflows) with configurable source and campaign attribution.
- **FR-LEAD-002:** Link Leads to existing Prompt 06 `Organisation`, `Department`, and `Contact` master records without duplicating master data; allow temporary unlinked Leads until master records are identified.
- **FR-LEAD-003:** Enforce duplicate checks on email, phone, contact, and organisation+requirement before creating a Lead; support linking new enquiries from existing contacts without overwriting prior lead history.
- **FR-LEAD-004:** Provide a structured, lightweight Qualification checklist and `Lead Temperature` (`Hot`, `Warm`, `Cold`).
- **FR-LEAD-005:** Enforce valid Lead status transitions, ownership assignment/reassignment history, and controlled reopening rules.
- **FR-LEAD-006:** Convert `Qualified` Leads into division-specific Opportunities (`Training BD` or `Project BD`) while preserving original attribution, preventing duplicate conversions, and locking the Lead in `Converted` status.
- **FR-LEAD-007:** Provide server-side paginated Lead list views, Lead profile views, role-based visibility (`Own Only` default), notifications, audit logs, and unambiguous KPI reporting.

---

## 3. Complete Lead Lifecycle

1. **Capture / Creation:** Lead enters via manual entry, website/landing-page form, email enquiry, Telegram, or WhatsApp workflow.
2. **Identification & Master Linking:** System checks for existing Contacts/Organisations (Prompt 06). If not yet identified (e.g., minimal inbound form), Lead is created with raw intake fields and flagged for master-record linking.
3. **Assignment & Ownership:** Lead is assigned to an owner (manual, default division router, or unassigned queue).
4. **Outreach & Follow-up:** Owner contacts prospect (`Not Contacted` → `Contacted` → `Initial Discussion` → `Requirement Identified`).
5. **Qualification:** Owner evaluates fit, authority, budget, and timeline using the Qualification Framework.
6. **Disposition:**
   - **Qualified → Conversion:** Owner converts Lead to a Training BD or Project BD Opportunity (`Converted`).
   - **Not Viable / Deferred:** Owner marks Lead `Not Interested`, `Disqualified` (with mandatory reason), or `On Hold`.
7. **Reopening (Exceptional):** Authorised users may reopen `Not Interested` / `Disqualified` / `On Hold` leads; reopening a `Converted` lead is restricted to `Super Admin` with documented reason.
8. **Archival:** Stale or closed-out leads may be archived without deleting historical attribution or audit trails.

---

## 4. Field Definitions and Validation Rules

Leads reference Prompt 06 master records (`organisation_id`, `department_id`, `contact_id`) rather than duplicating master data. Raw `intake_email`, `intake_phone`, and `intake_company_name` are used only until master records are linked.

| Field | Requirement | Type / Notes | Validation Rule |
| :--- | :--- | :--- | :--- |
| **Lead ID** | System-generated | Unique human-readable + UUID (e.g., `LD-000124`) | Immutable |
| **Lead Title / Subject** | **Mandatory** | Short summary (e.g., *"Corporate Power BI Training - ABC Corp"*) | Min 3 chars, max 200 chars |
| **Contact Person** | Conditionally Required | Link to `thrive.contacts` | Required before `Qualified` / Conversion |
| **Organisation** | Optional / Conditional | Link to `thrive.organisations` | Optional for individual prospects; recommended before Conversion |
| **Department** | Optional | Link to `thrive.departments` | Must belong to selected Organisation |
| **Email & Phone** | Conditionally Required | Intake fields (if Contact not yet linked) | At least one valid email or phone required on creation |
| **Lead Source** | **Mandatory** | Link to configurable `lead_sources` master | Must be an active source |
| **Service / Product Interest** | **Mandatory** | Multi-select/enum (College Training, Corporate Training, Online Training, Data Analytics, BI, Excel Automation, Software, Consulting, Other) | At least 1 selection |
| **Business Division** | **Mandatory** | `Training BD` or `Project BD` (or `Unassigned/General` during raw intake) | Must be `Training BD` or `Project BD` before `Qualified` |
| **Lead Owner** | **Mandatory** | `thrive.users` reference (commercial owner) | Must be an active THRIVE user (or Unassigned Queue on inbound) |
| **Assigned Employee** | Optional | `thrive.users` (if execution/follow-up delegated) | Must be an active THRIVE user |
| **Lead Status** | **Mandatory** | Lifecycle status (see Section 7) | Valid state transition only |
| **Priority** | Optional (Default: `Medium`) | `Low`, `Medium`, `High`, `Urgent` | Enum check |
| **Lead Temperature** | Optional (Default: `Warm`) | `Hot`, `Warm`, `Cold` | Enum check |
| **Estimated Deal Value** | Optional | Numeric + Currency (INR default) | Must be `>= 0` |
| **Expected Conversion Date** | Optional | Date | Warning if in the past on active leads |
| **Created Date** | System-generated | Timestamp (UTC) | Immutable |
| **Last Activity Date** | System-generated | Timestamp updated by logged calls/emails/meetings | Auto-maintained |
| **Next Follow-up Date** | Optional | Date/Time synced from open follow-ups | Must be future/valid date when scheduled |
| **Qualification Notes** | Conditionally Required | Structured/text summary of need, budget, timeline | Recommended before `Qualified` |
| **Disqualification Reason** | Conditionally Required | Structured reason + optional notes | **Mandatory** when status = `Disqualified` or `Not Interested` |
| **Campaign Attribution** | Optional | Link to `thrive.campaigns` | Must be valid campaign if provided |
| **UTM Information** | System-captured / Optional | `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content` | Auto-captured on web/landing-page forms |

### 4.1 Deferred Master-Record Linking Workflow
When a minimal enquiry arrives (e.g., name + email only from a landing page), THRIVE creates the Lead with `needs_master_linking = true`. Before the Lead can be marked `Qualified` or converted, the owner must either link an existing `Contact`/`Organisation` or promote the intake details into a new Prompt 06 `Contact`/`Organisation` (with duplicate checks).

---

## 5. Lead Sources and Attribution Framework

### 5.1 Configurable Lead Source Master
Super Admin / Marketing can manage active Lead Sources, seeded with:
`Website Enquiry`, `Landing Page`, `Email Enquiry`, `Phone Enquiry`, `WhatsApp`, `Telegram`, `Social Media`, `LinkedIn`, `Facebook`, `Instagram`, `Google`, `Advertising Campaign`, `Referral`, `Direct Outreach`, `College Outreach`, `Corporate Outreach`, `Events & Seminars`, `Existing Customer`, `Manual Entry`, `Other`.

### 5.2 Multi-Dimension Attribution Rules
- **Original Lead Source:** First recorded source that generated the Lead (**immutable** once set, preserved across updates and reassignments).
- **Latest Lead Source:** Updated if the same prospect re-engages via a newer campaign/channel before conversion.
- **Campaign Source:** Specific Marketing Campaign (`campaign_id`) linked to the Lead.
- **Lead Capture Channel:** Technical intake channel (`Manual CRM`, `Landing Page Form`, `Website Form`, `Email`, `Telegram`, `WhatsApp`, `CSV Import`).

---

## 6. Qualification Framework

Designed for speed and clarity in a small BD team—**no complex AI scoring**:

### 6.1 Practical Qualification Checklist
Owners evaluate up to 9 lightweight criteria (stored as structured attributes/notes):
1. **Business Relevance** (matches KVJ Analytics Training or Project services)
2. **Service Interest** (specific programme or project type identified)
3. **Organisation Type** (College, Corporate, Institutional, Individual)
4. **Decision-Maker Availability** (talking to decision-maker or confirmed intro path)
5. **Budget Indication** (`Confirmed`, `Estimated`, `Unknown`, `No Budget`)
6. **Requirement Clarity** (`Clear`, `Partial`, `Vague`)
7. **Expected Timeline** (`Immediate <1m`, `1–3m`, `3–6m`, `Exploratory`)
8. **Commercial Potential** (estimated deal size)
9. **Engagement Level** (responsive to calls/emails/meetings)

### 6.2 Numeric Lead Score Recommendation
- **Recommendation:** **Defer numeric lead scoring to Phase 2.** For **MVP**, use the simple **3-tier `Lead Temperature` (`Hot` / `Warm` / `Cold`)** combined with the Qualification Checklist. Complex numeric scoring adds configuration overhead without sufficient historical volume at launch.

---

## 7. Status and Transition Rules

### 7.1 Recommended Lead Statuses
| Status | Category | Meaning |
| :--- | :--- | :--- |
| `New` | Active (Untouched) | Newly captured; awaiting initial review/assignment. |
| `Not Contacted` | Active (Untouched) | Assigned to owner; first outreach not yet made. |
| `Contacted` | Active (In Progress) | Initial outreach attempted or connected. |
| `Initial Discussion` | Active (In Progress) | Discovery conversation underway. |
| `Requirement Identified` | Active (In Progress) | Client need & division clearly understood. |
| `Qualified` | Active (Ready) | Meets qualification criteria; ready to convert to Opportunity. |
| `Converted` | Terminal (Success) | Opportunity created; Lead locked from further pipeline edits. |
| `Not Interested` | Closed (Lost) | Prospect declined; requires reason. |
| `Disqualified` | Closed (Invalid/Unfit) | Spam, wrong fit, or duplicate/unviable; requires reason. |
| `On Hold` | Paused | Valid prospect deferred to a future date. |
| `Archived` | Inactive | Historical record hidden from active queues. |

### 7.2 Transition & Reopening Rules
- **Lead vs. Opportunity Boundary:** A `Converted` Lead is **never** treated as an active unqualified lead; all subsequent commercial stages (`Proposal`, `Negotiation`, `Closed Won/Lost`) occur on the **Opportunity** (Prompts 20–22).
- **Mandatory Reason:** Transitioning to `Not Interested` or `Disqualified` requires a structured reason.
- **Reopening:** Owners may reopen `On Hold` or `Not Interested` leads back to `Contacted` / `Initial Discussion`. Reopening a `Disqualified` or `Converted` lead requires **Super Admin** (or authorised Manager) approval with an audit note.

---

## 8. Ownership and Permissions

Following Prompt 05 ([05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md)):
- **Default Visibility:** **`Own Only`** (configurable to `Same Division/Team Read` by Super Admin).
- **Division Separation:** `Training BD` and `Project BD` leads are isolated from each other's teams; `CEO / Management` has company-wide read/export oversight; `Marketing` can view/create/assign leads for campaign operations.
- **Mailbox Privacy:** Super Admin and CEO **never** gain automatic access to private employee Gmail/Outlook mailboxes.
- **Assignment & Offboarding:**
  - Manual assignment and reassignment log an entry in `lead_assignment_history` and `audit_logs`.
  - **Unassigned Lead Queue:** Inbound leads without a matched owner enter a controlled queue visible to Super Admin/Marketing/Team Leads for prompt assignment.
  - **Employee Offboarding:** Deactivating a user triggers a mandatory bulk-reassignment workflow for their active leads.

---

## 9. Duplicate Detection

Integrated directly with Prompt 06 Organisation & Contact master data:
- **Checks Performed:**
  1. Exact Email match (`intake_email` or linked `Contact.official_email`).
  2. Exact normalised Phone/Mobile match.
  3. Same `Contact` already linked to an **active** Lead in the same Business Division.
  4. Same `Organisation` + similar Service Interest / Title within a configurable window (e.g., 30 days).
  5. Repeated website/landing-page submissions from the same email/phone.
  6. Enquiries from existing customers.
- **Handling Rules:**
  - **Exact Active Match:** Warn/prevent creating a duplicate Lead; offer to **view/append to the existing active Lead** (logging the new submission as an activity/response).
  - **Genuinely New Requirement:** If an existing Contact submits a *new* requirement (e.g., previously bought Excel Training, now enquires about a BI Project), allow creating a **new Lead** linked to the **same existing Contact & Organisation** (never duplicating the Contact).
  - **Uncertain Matches:** Flag as `Possible Duplicate` for manual review and controlled merge; **never** auto-merge uncertain records. All merges are logged in `audit_logs`.

---

## 10. Lead Capture Architecture

| Channel | Mechanism (v1 Zero-Cost) | Security & Data Controls |
| :--- | :--- | :--- |
| **Manual CRM Entry** | Authenticated THRIVE form | Zod validation, Prompt 06 duplicate check, RBAC enforced. |
| **Website & Custom Landing-Page Forms** | Public `POST /api/public/forms/[slug]` endpoint | **Never** connects directly to DB or exposes keys; server-side validation, IP/slug rate limiting, honeypot anti-spam, consent checkbox capture, UTM/campaign attribution, duplicate check. |
| **Email Enquiries** | User-initiated "Log/Create Lead from Email" in THRIVE | Respects Prompt 05 mailbox privacy; links email thread to Lead. |
| **Telegram Bot / Mini App** | Official free Telegram Bot webhook / Mini App | Verified webhook secret / `initData` HMAC; creates Lead in `thrive` via BFF. |
| **WhatsApp Click-to-Chat** | Manual `wa.me` outreach + quick-log Lead form | Zero-cost manual logging (no WABA in v1). |
| **CSV/Excel Import & Ad APIs** | **Phase 2 / Future** | Deferred per Prompt 02/03; disabled until approved. |

---

## 11. Profile and List-Page Requirements

### 11.1 Lead Profile Page (Information Architecture)
1. **Header:** Lead ID, Title, Status badge, Temperature/Priority, Owner, Quick Actions (`Edit`, `Schedule Follow-up`, `Log Activity`, `Convert to Opportunity`, `Disqualify`).
2. **Overview & Qualification:** Division, Service Interest, Estimated Value, Expected Conversion Date, Qualification Checklist & Notes.
3. **Contact & Organisation Card:** Linked Contact & Organisation (or "Link Master Record" prompt if unlinked), with `Email` and `wa.me` quick links.
4. **Source & Attribution Card:** Original Source, Latest Source, Campaign, Capture Channel, UTM parameters.
5. **Ownership & Assignment History:** Current owner, assigned employee, reassignment log.
6. **Communication History & Activities:** CRM-logged emails, calls, meetings, notes, follow-ups, and conversion/audit history.

### 11.2 Lead List Page
- **Server-side** search, sorting, and pagination (25/50/100 rows).
- **Filters:** Status, Priority, Temperature, Owner, Division, Lead Source, Campaign, Created/Follow-up Date range.
- **Visuals:** Clean status & temperature badges, overdue follow-up indicator, and permission-gated `Export CSV` button.

---

## 12. Conversion Workflow

When a Lead reaches `Requirement Identified` or `Qualified` and is ready for commercial deal tracking:
1. User clicks **Convert to Opportunity**.
2. **Pre-checks:** Verify Lead is not already `Converted`, Business Division (`Training BD` or `Project BD`) is set, and `Contact` (plus `Organisation` if applicable) is linked or created.
3. **Opportunity Creation:** Create Opportunity in the target division pipeline (Prompt 20/21/22), copying Title, Contact, Organisation, Department, Service Interest, Estimated Value, Owner, and **Original Source & Campaign Attribution**.
4. **Linkage & Lock:** Link `converted_opportunity_id`, record `converted_at` and `converted_by`, transition Lead status to `Converted`, and lock Lead from duplicate conversion.

---

## 13. KPIs and Reporting Definitions

| Metric | Formula & Denominator | Phase |
| :--- | :--- | :--- |
| **Total / New Leads** | Count of non-merged Leads created in period (filtered by Source, Campaign, Division, Owner, Service). | **MVP** |
| **Qualified Leads** | Count of Leads reaching `Qualified` or `Converted` in period. | **MVP** |
| **Unqualified / Disqualified Leads** | Count of Leads marked `Disqualified` or `Not Interested`. | **MVP** |
| **Lead Qualification Rate** | `(Qualified + Converted Leads) / Total Non-Duplicate Leads created in cohort × 100`. | **MVP** |
| **Lead Conversion Rate** | `Converted Leads / Total Non-Duplicate Leads in cohort × 100`. | **MVP** |
| **Follow-up Overdue Count** | Active Leads with `next_followup_at < NOW()`. | **MVP** |
| **Lead Ageing** | `NOW() - created_at` for active non-terminal Leads (bucketed: 0–7d, 8–14d, 15–30d, 30+d). | **Phase 2** |
| **Lead Response Time** | `first_contacted_at - created_at` (median/average). | **Phase 2** |
| **Duplicate Lead Rate** | `Duplicate/Merged Leads / Total Inbound Submissions × 100`. | **Phase 2** |

---

## 14. Audit and Notification Requirements

- **Notifications (In-App + Optional Telegram Bot):** New lead assignment, lead reassignment, unassigned inbound lead alert, overdue follow-up alert, lead status change (key milestones), and lead conversion. *(Full follow-up execution workflows are defined in Prompt 23.)*
- **Immutable Audit Events (`thrive.audit_logs`):** Lead creation, ownership/reassignment changes, status transitions (including exceptional reopens), conversion to Opportunity, duplicate merges, CSV exports, and archive/delete actions.

---

## 15. Conceptual Entity Relationships

All entities live strictly in the **`thrive` schema** of the independent Central Database (zero `UCT` dependency, zero `public` schema tables, no SQL/DDL here):
- `thrive.leads` → links to `thrive.contacts` (nullable until linked), `thrive.organisations` (nullable), `thrive.departments` (nullable), `thrive.lead_sources` (mandatory), `thrive.campaigns` (optional), `thrive.users` (owner & assignee), and `thrive.opportunities` (nullable `converted_opportunity_id`).
- `thrive.lead_sources` → configurable source master.
- `thrive.lead_assignment_history` → tracks `lead_id`, `from_user_id`, `to_user_id`, `changed_by`, `changed_at`.
- `thrive.lead_duplicate_flags` → tracks flagged possible duplicates and manual merge resolution.

---

## 16. MVP / Phase 2 / Future Classification & Commercial Feasibility

### 16.1 Phase Classification
- **MVP:** Manual Lead CRUD, Landing-Page/Website secure form intake, Prompt 06 master-record linking, exact/possible duplicate checks, `Hot`/`Warm`/`Cold` temperature + Qualification checklist, `Own Only` RBAC, Lead-to-Opportunity conversion, basic notifications, and core Lead KPIs.
- **Phase 2:** CSV/Excel bulk import, numeric lead scoring (if volume justifies), automated round-robin routing rules, lead ageing/response-time analytics, and Telegram Mini App quick-capture.
- **Future Enhancement:** Automated Meta/Google/LinkedIn Lead Ads sync (requires paid ad accounts/Admin approval) and AI-assisted enrichment (only if revenue justifies cost).

### 16.2 Commercial & Operational Feasibility
For KVJ Analytics' small team, this design captures every inbound enquiry automatically at **zero additional cost**, prevents leads from slipping through cracks via clear ownership and follow-up dates, and keeps manual effort minimal (only 4–5 mandatory fields to log a lead). Automation is focused on deduplication, attribution capture, and notifications—while qualification and relationship-building remain human-led.

---

## 17. Dependencies on Other THRIVE Modules
- **Prompt 05 (Auth & RBAC):** `Own Only` default visibility, division isolation, and audit logging.
- **Prompt 06 (Org, Dept & Contact):** Master record linking and duplicate detection.
- **Prompts 20, 21, 22 (Opportunities, Training BD, Project BD):** Target entities for Lead Conversion.
- **Prompt 23 (Follow-ups & Activities):** Scheduling and tracking follow-up reminders.
- **Landing Pages, Campaigns, Email & Telegram Modules:** Inbound lead generation and notifications.

---

## 18. Open Decisions
1. **Unassigned Inbound Lead Routing:** Should inbound landing-page leads without a pre-assigned owner go to a shared `Unassigned Queue` (notifying Super Admin/Marketing) or auto-assign to a designated division lead?
2. **Lead Ageing Thresholds:** Confirm what inactivity threshold (e.g., 7 days vs. 14 days without activity) should flag a Lead as "Stale" for notifications.
3. **Auto-Creation vs. Staged Linking on Forms:** On verified landing-page submissions with full Name + Email + Company, should THRIVE auto-create the Contact/Organisation immediately (if no duplicate) or hold in `needs_master_linking` for human review?

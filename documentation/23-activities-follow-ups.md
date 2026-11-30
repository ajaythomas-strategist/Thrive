# THRIVE — Shared Activities, Follow-ups & Reminders

**Document Status:** Planning Stage 23 (Prompt 23)  
**Product:** THRIVE by KVJ Analytics  
**Module:** Shared Activities, Follow-ups & Reminders (`thrive` schema)  
**Primary References:**  
- [05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md)  
- [06-organisation-department-contact-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/06-organisation-department-contact-management.md)  
- [07-crm-lead-generation.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/07-crm-lead-generation.md)  
- [08-marketing-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/08-marketing-management.md)  
- [20-sales-business-development.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/20-sales-business-development.md)  
- [21-training-business-development.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/21-training-business-development.md)  
- [22-project-business-development.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/22-project-business-development.md)

---

## 1. Business Objective

Provide **one shared, lightweight Activities and Follow-ups engine** across Marketing, CRM, Sales, Training BD, and Project BD so KVJ Analytics teams can log interactions, schedule outreach, track proposal follow-ups, prevent missed next actions, and maintain a unified relationship timeline—at **₹0 additional software cost** and without duplicating the separate Task Management application.

---

## 2. Core Architecture

- **Single Shared Engine (`thrive` schema):** Uses `thrive.activities`, `thrive.follow_ups`, `thrive.activity_types`, and `thrive.activity_outcomes`. **Zero** division-specific duplicate tables (`training_activities` or `project_activities` are prohibited).
- **Polymorphic / Explicit CRM Linking:** Each Activity and Follow-up links to `business_division` (`Marketing`, `CRM`, `Sales`, `Training BD`, `Project BD`) and explicit optional FKs (`organisation_id`, `department_id`, `contact_id`, `lead_id`, `opportunity_id`, `proposal_id`, `campaign_id`) with a constraint requiring at least one valid CRM/commercial parent—preventing orphaned or ambiguous links.

---

## 3. Activity Types

A configurable `thrive.activity_types` master (never hardcoded in app logic), seeded with 20 practical types:
`Phone Call`, `Email`, `WhatsApp Communication`, `Telegram Communication`, `Meeting`, `Online Meeting`, `College Visit`, `Corporate Visit`, `Client Discussion`, `Discovery Session`, `Requirement Gathering`, `Technical Discussion`, `Proposal Preparation`, `Proposal Submission`, `Proposal Follow-up`, `Negotiation`, `Presentation or Demonstration`, `Referral Discussion`, `Internal Review`, `Other`.
- Strictly distinguishes a **Planned Activity** (`status = Planned`) from an **Actual Completed Interaction** (`status = Completed` + `completed_at` + `outcome`).

---

## 4. Activity Lifecycle

- **Statuses:** `Planned` → `In Progress` → `Completed` | `Cancelled` | `Not Completed`.
- **Rule:** Planned activities are **never** automatically marked `Completed`.
- **Core Fields:** `Title`, `Activity Type`, `Description`, `Linked Entities`, `Business Division`, `Owner`, `Assigned User`, `Planned Start`, `Actual Completion Timestamp`, `Outcome` (`thrive.activity_outcomes`), `Notes`, `Next Action`, `is_system_generated`, `Created By/At`, `Updated At`.

---

## 5. Follow-up Management

A Follow-up (`thrive.follow_ups`) represents a specific future customer-facing action or reminder:
- **Fields:** `Title`, `Description`, `Related Entity` (Lead/Contact/Org/Opportunity), `Related Activity`, `Business Division`, `Assigned User`, `Due Date & Time`, `Priority` (`Low`, `Normal`, `High`, `Urgent`), `Status` (`Pending`, `Completed`, `Cancelled`, `Overdue`), `Completion Outcome`, `Completed At`, `Created By/At`.
- **Overdue Calculation:** A `Pending` Follow-up is `Overdue` whenever `due_at < NOW()` (computed dynamically in queries/views or flagged via scheduled check).
- **Rescheduling & Integrity:** Follow-ups are never silently marked `Completed`. Rescheduling updates `due_at` while preserving `previous_due_at` and reason in `audit_logs` / reschedule history.

---

## 6. Next Action and Follow-up Rules

- **Post-Activity Workflow:** Upon completing an Activity, the UI offers a quick `Schedule Next Follow-up` option (pre-linking the same Contact/Lead/Opportunity). An Activity **never** auto-creates a Follow-up unless the user explicitly chooses to or a specifically approved rule applies.
- **Duplicate Safeguard:** Warn if an identical open Follow-up already exists for the same `assigned_user + entity + due_date`.
- **Reassignment:** Authorised users/leads can reassign Follow-ups within permitted scopes with full audit logging.

---

## 7. Business Division Integration

All divisions share the exact same `activities` and `follow_ups` engine, tagged by `business_division`:
- *Training BD:* College outreach, HOD/Placement Cell follow-ups, Corporate HR discussions, Training proposal follow-ups, Online enquiry follow-ups.
- *Project BD:* Company outreach, Discovery meetings, Technical requirement discussions, Solution reviews, Project proposal follow-ups, Commercial negotiations.

---

## 8. Automatic Activity Creation and Communication History

- **Controlled System-Generated Events:** Emails sent via THRIVE (Prompt 09/10), User-reported WhatsApp shares (Prompt 18), Proposal submissions (Prompt 20), and Lead qualifications (Prompt 07) write `is_system_generated = true` records with `idempotency_key` (preventing duplicates).
- **Honesty & Privacy Rules:**
  - Never claim an email or WhatsApp message was delivered solely from a link open or provider acceptance.
  - Never copy private employee mailbox contents into shared activity history (Prompt 09/10 privacy rules).

---

## 9. Follow-up Notifications and Reminders

Reuses THRIVE's in-app notification centre and **Prompt 16 Telegram Bot** (personal notifications only in MVP):
- **MVP Triggers:** Newly assigned/reassigned Follow-up, Due-Today digest, Overdue alert, High/Urgent priority alert.
- **Controls:** User-configurable preferences, deduplicated alerts (no spam loops), zero sensitive PII in Telegram messages, and immediate stop on user deactivation or Telegram disconnect.

---

## 10. Dashboards and Views

- **Standard Views:** `My Activities`, `My Follow-ups`, `Today's Follow-ups`, `Upcoming Follow-ups`, `Overdue Follow-ups`, `Completed Activities`, `By Division`, `By User`, `By Organisation/Contact/Opportunity`, `Recent Interactions`.
- **Filters:** Date range, Activity Type, Status, Priority, Business Division, Assigned User, Related Entity.
- **Default Landing Views:** BD/Sales Execs → `Today's & Overdue Follow-ups`; Division Leads → `Team Activities & Overdue`; CEO/Management → `Division Activity & Completion Summary`.

---

## 11. Activity and Follow-up Analytics

- **Metrics (Exact Denominators):**
  - `Activities Completed` / `Planned` (excludes `Cancelled`).
  - `Follow-ups Created`, `Completed`, `Overdue`.
  - `Follow-up Completion Rate = Completed Follow-ups / (Completed + Overdue + Past-Due Cancelled) × 100` *(excludes future-due Pending items)*.
  - `Average Follow-up Delay = AVG(completed_at - due_at)` for late completions.
  - `Opportunities with No Next Follow-up` & `Opportunities with No Recent Activity`.
- **Rule:** Activity counts measure execution discipline—never used as a substitute for revenue or sales performance.

---

## 12. Stale Opportunity and Inactivity Integration

- **Stale Leads (Prompt 07):** Preserves the approved **7-calendar-day** inactivity rule (excluding terminal/exempt statuses); never auto-reassigns Leads.
- **Inactive Opportunities (Prompt 20):** Flags open Opportunities with no logged activity in `N` days (configurable, e.g., 14 days) AND separately flags `Missing Next Follow-up` vs. `Overdue Follow-up`.
- **No Auto-Mutations:** Inactivity **never** automatically changes Opportunity stage or marks deals `Lost`.

---

## 13. Permissions and Data Isolation

Enforced via **Prompt 05 RBAC** (server-side BFF + PostgreSQL RLS):
- **`Own Only` Default:** Executives view/manage their own assigned Activities & Follow-ups (or Division/Team when configured).
- **Strict Division Isolation:** Training BD users cannot access Project BD activities/follow-ups, and vice versa.
- **Assignment Scope:** Users can assign Follow-ups only to active users within their permitted division/team.
- **Mailbox Privacy:** Private Gmail/Outlook content remains protected under Prompts 09 & 10.

---

## 14. Audit and History

Immutable `thrive.audit_logs` records all creations, edits, completions, cancellations, reschedules (preserving `previous_due_at`), reassignments, priority changes, and entity-link changes.

---

## 15. Database Conceptual Requirements

All entities reside exclusively in the **`thrive` schema** in the independent Central Database (no `UCT`, no `public`, no SQL/DDL here):
- `thrive.activity_types` & `thrive.activity_outcomes` (configurable masters).
- `thrive.activities` (indexed on `owner_id`, `business_division`, `status`, `planned_at`, `lead_id`, `opportunity_id`, `idempotency_key`).
- `thrive.follow_ups` (indexed on `assigned_user_id`, `business_division`, `status`, `due_at`, `opportunity_id`, `lead_id`).

---

## 16. Strict Operational Boundaries

Explicitly **excludes**: full project task management, software development sprints, bug/issue tracking, Kanban execution boards, employee attendance, payroll, leave management, resource scheduling, student/trainer attendance, batch timetables, LMS, and accounting/invoicing. KVJ's **Task Management application remains completely separate**.

---

## 17. Zero-Cost Feasibility
**₹0 additional software cost**—runs on existing Next.js app, Central Database (`thrive`), in-app notifications, and free Prompt 16 Telegram Bot API.

---

## 18. MVP / Phase 2 / Future
- **MVP:** Shared `activities` & `follow_ups`, Activity Type/Outcome masters, manual creation & completion, rescheduling with history, `My Activities` / `My Follow-ups` / `Today` / `Overdue` views, basic in-app + Telegram reminders, division isolation, audit logs, basic KPIs & stale indicators.
- **Phase 2:** Granular notification schedules, recurring follow-ups, automated event-driven activity enrichment, advanced team comparison analytics.
- **Future:** Predictive next-best-action suggestions and engagement intelligence.

---

## 19. Risks and Mitigations
- **Duplicate Activities / Alert Fatigue:** Mitigated by `idempotency_key`, duplicate follow-up warnings, and priority-filtered digests.
- **Cross-Division Leakage:** Mitigated by `business_division` RLS policies.
- **Confusion with Task Management App:** Mitigated by requiring CRM/BD entity linkage on every THRIVE Follow-up.

---

## 20. Acceptance Criteria
- **AC-ACT-01:** One shared `activities` and `follow_ups` engine serves Marketing, CRM, Sales, Training BD, and Project BD without duplicate division tables.
- **AC-ACT-02:** Planned activities never auto-complete; Follow-ups compute `Overdue` accurately and preserve `previous_due_at` on reschedule.
- **AC-ACT-03:** Completing an Activity allows optional next Follow-up creation without forcing automatic creation.
- **AC-ACT-04:** System-generated communication activities use `idempotency_key` and respect Prompt 09/10 mailbox privacy.
- **AC-ACT-05:** Training BD and Project BD users cannot access each other's Activities or Follow-ups.
- **AC-ACT-06:** Stale Lead (7-day) and Inactive Opportunity indicators flag records without auto-reassigning or auto-closing deals.
- **AC-ACT-07:** All data stays in `thrive` at ₹0 extra cost, with zero Task Management / LMS / HR overlap.

---

## 21. Unresolved Decisions

| # | Question | Business Implication | Recommended Default | Blocks MVP? |
| :--- | :--- | :--- | :--- | :--- |
| **1** | Default reminder timing before Follow-up due date? | Affects daily planning vs. alert noise. | **Morning Due-Today Digest (9:00 AM IST)** + optional 30-min prior alert for `High/Urgent`. | No |
| **2** | Should overdue reminders repeat, and how often? | Prevents missed deals vs. notification fatigue. | **Once daily** in the morning digest until completed or rescheduled. | No |
| **3** | Can users assign Follow-ups to another user within their division? | Enables manager/team handoffs. | **Yes** within permitted division/team (audited). | No |
| **4** | Can CEO/Management view all division activities or summaries only? | Executive visibility vs. noise. | **Full read access** to activity logs & summaries (private mailboxes still excluded). | No |
| **5** | Are recurring Follow-ups needed in MVP or Phase 2? | Adds recurrence scheduling complexity. | **Phase 2** (manual next follow-up suffices in MVP). | No |
| **6** | Should specific Opportunity events auto-create a Follow-up? | Risk of unwanted clutter vs. discipline. | **No auto-creation in MVP**; prompt user on `Proposal Submitted`. | No |
| **7** | Which Activity/Follow-up KPIs belong on the main CEO dashboard? | Balances executive view. | **Overdue Follow-ups Count**, **Follow-up Completion Rate**, and **Inactive Opportunities Count**. | No |

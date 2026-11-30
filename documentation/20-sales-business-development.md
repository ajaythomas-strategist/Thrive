# THRIVE — Sales & Business Development Management

**Document Status:** Planning Stage 20 (Prompt 20)  
**Product:** THRIVE by KVJ Analytics  
**Module:** Core Sales & Business Development Framework (`thrive` schema)  
**Primary References:**  
- [05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md)  
- [06-organisation-department-contact-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/06-organisation-department-contact-management.md)  
- [07-crm-lead-generation.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/07-crm-lead-generation.md)  
- [08-marketing-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/08-marketing-management.md)  
- [10-unified-inbox-communication-history.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/10-unified-inbox-communication-history.md)  
- [15-landing-page-publishing-lead-capture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/15-landing-page-publishing-lead-capture.md)

---

## 1. Executive Summary

This document defines the central **Sales & Business Development Management** framework for **THRIVE by KVJ Analytics**. It governs how qualified CRM Leads (Prompt 07) convert into Opportunities, progress through structured pipeline stages, manage requirements, proposals, and commercial approvals, and close as **Won** or **Lost** deals driving revenue analytics.

This module establishes the shared commercial backbone used by **Training Business Development (Prompt 21)** and **Project Business Development (Prompt 22)** without duplicating their division-specific workflows or Prompt 23's shared activity/follow-up architecture.

---

## 2. Business Objective

Systematically manage KVJ Analytics' commercial conversion across all 8 service lines:
1. Professional & Online Training
2. College & Institutional Training
3. Corporate Training
4. Data Analytics & Business Intelligence Projects
5. Excel & Business Process Automation
6. Software Products & Solutions
7. Technology Consulting
8. Other Approved Business Opportunities

---

## 3. Sales Process Architecture

- **End-to-End Lifecycle:** `Qualified Lead (Prompt 07) → Opportunity Created → Requirement Understanding → Proposal Preparation → Proposal Submitted → Negotiation → Verbal Confirmation → Won / Lost / On Hold`.
- **Key Distinctions:**
  - **Lead:** An unverified or early-stage enquiry being qualified (Prompt 07).
  - **Opportunity:** A qualified commercial deal with an estimated value, division, stage, and expected close date.
  - **Customer:** An Organisation/Contact with at least one `Won` Opportunity.
  - **Won Deal:** A closed `Won` Opportunity with confirmed commercial closure details (distinct from cash collection/accounting).
- **Conversion & Anti-Duplication:** Qualified Leads convert into Opportunities preserving `Original Lead Source`, `Campaign`, and `conversion_date`. Existing Customers/Organisations can also initiate new Opportunities directly. Active duplicate Opportunity checks warn if an open Opportunity already exists for the same Organisation + Service + similar scope, while allowing multiple distinct Opportunities per Organisation (e.g., Corporate Training + BI Project).

---

## 4. Opportunity Management

Conceptual fields in `thrive.opportunities`:
- **Identity & Links:** `Opportunity ID` (e.g., `OPP-000101`), `Opportunity Name`, `Organisation`, `Primary Contact`, `Related Lead` *(nullable if direct)*, `Business Division` (`Training BD` / `Project BD`), `Business Category`, `Product/Service`.
- **Ownership:** `Opportunity Owner`, `Supporting Team Members`.
- **Commercials:** `Opportunity Stage`, `Estimated Deal Value`, `Expected Revenue`, `Probability of Closure (%)`, `Currency` (**INR ₹ default**, multi-currency structure future-ready), `Expected Closing Date`, `Actual Closing Date`.
- **Attribution:** `Source Campaign`, `Original Lead Source` *(immutable)*, `Latest Lead Source`.
- **Execution & Outcome:** `Competitor Information`, `Next Expected Action`, `Last Activity Date`, `Priority`, `Notes`, `Won/Lost Status`, `Lost Reason` *(mandatory if Lost)*.

---

## 5. Sales Pipeline

| # | Stage | Default Prob. *(Configurable)* | Entry / Exit Rules |
| :--- | :--- | :--- | :--- |
| **1** | `Qualification` | 10% | Entry: Converted Lead or direct qualified enquiry. Exit: Contact/Org & Division confirmed. |
| **2** | `Requirement Understanding` | 25% | Entry: Discovery active. Exit: Requirement summary captured. |
| **3** | `Solution / Proposal Preparation` | 40% | Entry: Scope clear. Exit: Proposal/Quote drafted. |
| **4** | `Proposal Submitted` | 60% | Entry: Approved proposal sent to client. Exit: Client feedback/negotiation. |
| **5** | `Discussion / Negotiation` | 75% | Entry: Active commercial/scope negotiation. Exit: Terms agreed or rejected. |
| **6** | `Verbal Confirmation` | 90% | Entry: Client verbally confirmed; awaiting PO/sign-off. Exit: Final closure. |
| **7** | `Won` | 100% | Terminal. **Requires Final Deal Value, Actual Close Date, and Accepted Proposal/Ref.** |
| **8** | `Lost` | 0% | Terminal. **Requires structured Lost Reason.** |
| **9** | `On Hold` | 0% *(excluded from active forecast)* | Paused deal; kept strictly separate from `Lost`. |

- **Views & Controls:** List & Kanban views filterable by division, owner, stage, priority, value, and close date; displays count and total value per stage; logs every transition in `opportunity_stage_history`; flags stale opportunities without recent activity.

---

## 6. Opportunity Qualification

Reuses Prompt 07's Lead Qualification inputs (need, decision-maker, budget, timeline, fit) without duplicating them, adding a lightweight commercial classification:
- **`High Potential` / `Medium Potential` / `Low Potential`** — avoiding complex numeric scoring in MVP.

---

## 7. Requirement and Discussion Management

Captures commercial scoping in `thrive.opportunity_requirements` and central activities:
- Requirement summary, pain points, expected deliverables, high-level scope, preferred timeline, budget indication, decision-making process, technical requirements, competitor notes, and next action.
- Respects Prompt 10's privacy rules (never leaks private mailbox content) and avoids project delivery/task execution details.

---

## 8. Proposal and Quotation Management

- **Lifecycle:** `Draft → Internal Review → Approved → Sent → Under Discussion → Accepted / Rejected / Expired`.
- **Versioning:** Immutable `proposal_versions`—submitted proposals are **never** overwritten; revisions create `v2`, `v3`, etc.
- **MVP vs. Phase 2:**
  - **MVP:** Record proposal metadata (Proposal #, Version, Date, Validity, Scope Summary, Commercial Value, Taxes, Payment Terms, Delivery Timeline) and upload/link externally prepared PDF/documents in `thrive-assets` (no built-in invoice/accounting or complex PDF builder needed in MVP).
  - **Phase 2:** Automated proposal document generation from reusable THRIVE templates.

---

## 9. Commercial Approval and Discount Governance

- **Triggers:** Discount requests above standard margin, non-standard payment terms, special pricing, high-value deals, or material commercial revisions.
- **Controls:** Server-side RBAC enforcement; immutable `commercial_approvals` log (approver, decision, timestamp, comments); approved proposal versions locked from unauthorised edits; revisions re-enter review.
- **Thresholds:** Configurable by Super Admin/CEO—**no hardcoded fixed monetary limits** without owner confirmation (recommended defaults provided in Section 22).

---

## 10. Sales Follow-ups and Activities

Reuses **Prompt 23 (Follow-ups, Tasks & Activities)** for Discovery Calls, Meetings, Proposal Prep/Follow-up, Negotiation, and Closure reminders—integrating with **Prompt 16 Telegram alerts** and **Prompt 17 Mini App** without duplicating KVJ's separate Task Management application.

---

## 11. Customer Account Management

Reuses Prompt 06 `Organisations`, `Departments`, and `Contacts` (no duplicate master tables). Adds a lightweight **Customer Account Summary** tab on Organisation profiles showing Active Opportunities, Won Deals, Lost Deals, Proposal History, Revenue History, Recent Activities, and Related Campaigns (RBAC-scoped).

---

## 12. Revenue Forecasting

- **Formula:** `Weighted Pipeline Value = Estimated Deal Value × Probability of Closure`
- **Rules:**
  - `Won` uses actual confirmed commercial value.
  - `Lost` is excluded from active pipeline forecasts.
  - `On Hold` is displayed separately and excluded from active forecasts.
  - Opportunities missing an Estimated Deal Value are excluded from numeric sums and flagged as `Incomplete Value`.
  - Forecasts are explicitly labelled as **estimates**, never guaranteed revenue.

---

## 13. Sales Performance Analytics

- **Lead Conversion:** Leads Received, Qualified, Opportunities Created, `Lead-to-Opp Rate (Converted Leads / Non-Duplicate Leads × 100)`.
- **Pipeline:** Active Count, Total Pipeline Value, Weighted Pipeline Value, Stage-wise Count/Value, Stale Deals Count.
- **Closure:** Won Count, Lost Count, `Win Rate (Won / (Won + Lost) × 100)`, Average Deal Size (`Total Won Value / Won Count`), Average Sales Cycle (`AVG(Actual Close - Created Date)`), Lost Reasons breakdown.
- **Revenue:** Monthly/Quarterly Expected vs. Won Revenue, by Division, Service Category, and Campaign.
- **Financial Distinction:** Strictly separates `Estimated Revenue`, `Weighted Forecast`, `Confirmed Won Revenue`, and `Collected Cash` (accounting/payment collection remains outside THRIVE).

---

## 14. Team Management and RBAC

Following **Prompt 05** (`Own Only` default; configurable `Same Division/Team Read`; strict Training BD vs. Project BD isolation):

| Permission | Super Admin | CEO / Management | Marketing | Sales | Training BD | Project BD |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **View Opportunities** | All | All | Attributed Only | Own/Team | Own/Training Div | Own/Project Div |
| **Create / Edit / Stage Change** | All | No | No | Own/Team | Own/Training Div | Own/Project Div |
| **Assign Owners** | All | No | No | Team (if Lead) | Div (if Lead) | Div (if Lead) |
| **Create Proposals** | All | No | No | Own/Team | Own/Training Div | Own/Project Div |
| **Approve Commercial Terms** | Yes | Yes | No | No | No | No |
| **Mark Won / Lost** | All | No | No | Own/Team | Own/Training Div | Own/Project Div |
| **View Revenue & Export** | All | All | Campaign ROI | Own/Team | Training Div | Project Div |

---

## 15. Module Integration Contracts
- **Prompts 05–08:** RBAC, Master Orgs/Contacts, Lead Conversion & immutable attribution, Campaign ROI.
- **Prompts 09–10, 12, 15, 18, 19:** Communication history, email/landing-page/WhatsApp/ad attribution.
- **Prompts 16–17:** Telegram notifications & Mini App Opportunity/Follow-up summaries.

---

## 16. Database Conceptual Requirements

All entities belong exclusively to the **`thrive` schema** in the independent Central Database (no `UCT`, no `public`, no SQL/DDL here):
- `thrive.opportunities`
- `thrive.opportunity_stage_history`
- `thrive.opportunity_team_members`
- `thrive.opportunity_requirements`
- `thrive.proposals` & `thrive.proposal_versions`
- `thrive.commercial_approvals`
- `thrive.opportunity_lost_reasons` *(configurable master)*
*(Reuses `users`, `organisations`, `departments`, `contacts`, `leads`, `activities`, `campaigns`, `audit_logs`.)*

---

## 17. Zero-Cost Feasibility
**₹0 additional software cost**—runs on existing Next.js app, Central Database (`thrive`), `thrive-assets` (for proposal PDFs), and open-source UI components (Kanban/charts).

---

## 18. MVP / Phase 2 / Future Roadmap
- **MVP:** Lead-to-Opportunity conversion, Opportunity CRUD, 9-stage Pipeline (List & Kanban), Stage History, Division isolation & `Own Only` RBAC, Requirement notes, Basic Proposal record + file upload/link, Commercial Approval workflow, Follow-up integration, Won/Lost validation, Weighted Forecast & Sales Analytics, Audit Logs.
- **Phase 2:** Template-based Proposal PDF generation, multi-tier approval chains, enhanced Customer Account insights, sales cycle/cohort comparisons.
- **Future:** Predictive win-rate intelligence, Customer Lifetime Value (CLV), and multi-currency FX reporting.

---

## 19. Dependencies and Boundaries
- **Prompt 07** owns Lead lifecycle; **Prompt 08** owns Marketing Campaigns; **Prompt 05** owns RBAC.
- **Prompt 21** details Training BD specifics; **Prompt 22** details Project BD specifics; **Prompt 23** owns shared Follow-ups & Activities.
- Training delivery, LMS, project execution, and accounting/invoicing remain **outside** THRIVE.

---

## 20. Risks and Mitigations
- **Duplicate Opportunities / Inflated Forecasts:** Mitigated by active-opp duplicate warnings, `Incomplete Value` exclusion, and weighted probabilities.
- **Unauthorised Discounts / Stale Deals:** Mitigated by server-side commercial approval locks and inactivity alerts.
- **Won vs. Cash Confusion:** Mitigated by explicit UI labels separating Confirmed Won Revenue from Cash Collected.

---

## 21. Acceptance Criteria
1. **AC-SLS-01:** Authorised user can convert a `Qualified` Lead into an Opportunity while preserving immutable `Original Lead Source`.
2. **AC-SLS-02:** Pipeline stages enforce transition rules, record `opportunity_stage_history`, and separate `On Hold` from `Lost`.
3. **AC-SLS-03:** Marking `Won` fails without Final Deal Value and Close Date; marking `Lost` fails without a Lost Reason.
4. **AC-SLS-04:** Proposal versions are immutable once submitted; commercial approvals enforce server-side RBAC.
5. **AC-SLS-05:** Training BD and Project BD users cannot access each other's Opportunities.
6. **AC-SLS-06:** Weighted pipeline and Won Revenue calculations match documented formulas and exclude incomplete/lost deals from active forecasts.
7. **AC-SLS-07:** All data resides in `thrive` with zero `UCT` dependency or paid CRM SaaS.

---

## 22. Unresolved Decisions (With Recommended Defaults)
1. **Commercial Approval Thresholds:** *Recommended Default:* Require CEO/Super Admin approval for any discount `> 10%` or deal value `> ₹2,00,000` (configurable in Admin Settings).
2. **Proposal Approval Requirement:** *Recommended Default:* Standard-priced proposals can be sent by the Owner; only discounted/non-standard proposals require Internal Review/Approval.
3. **Minimum Won Closure Info:** *Recommended Default:* Final Deal Value, Actual Close Date, and Accepted Proposal Reference (or PO/Confirmation Note).
4. **Proposal Generation Timing:** *Recommended Default:* Keep automated PDF generation in **Phase 2**; record external proposal metadata/PDFs in **MVP**.
5. **Opportunity Reassignment:** *Recommended Default:* Only Super Admin or Division/Team Leads can reassign another user's Opportunity.

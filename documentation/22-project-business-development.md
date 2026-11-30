# THRIVE — Project Business Development (Project BD)

**Document Status:** Planning Stage 22 (Prompt 22)  
**Product:** THRIVE by KVJ Analytics  
**Module:** Project Business Development (`thrive` schema)  
**Primary References:**  
- [01-product-vision.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/01-product-vision.md)  
- [02-complete-business-requirements.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/02-complete-business-requirements.md)  
- [03-technical-architecture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/03-technical-architecture.md)  
- [05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md)  
- [06-organisation-department-contact-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/06-organisation-department-contact-management.md)  
- [07-crm-lead-generation.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/07-crm-lead-generation.md)  
- [08-marketing-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/08-marketing-management.md)  
- [20-sales-business-development.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/20-sales-business-development.md)  
- [21-training-business-development.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/21-training-business-development.md)

---

## 1. Business Objective

Build a repeatable, commercially disciplined **Project Business Development (Project BD)** workflow inside THRIVE to acquire, qualify, propose, negotiate, and close revenue-generating engagements across:
- Data Analytics & Business Intelligence projects
- Power BI dashboards & reporting solutions
- Excel automation & business process automation
- Custom software, web applications, & database/data solutions
- Technology consulting, digital transformation, & software products/solutions

Supports both inbound enquiries and proactive business development at **₹0 additional software cost**, while keeping software delivery and project execution strictly outside THRIVE.

---

## 2. Project BD Categories

A configurable **Project Category Master** (`thrive.project_categories`, editable by Super Admin—never hardcoded) seeded with:
1. Data Analytics & Business Intelligence
2. Power BI & Dashboard Development
3. Excel & Business Process Automation
4. Custom Software Development
5. Web Application Development
6. Database & Data Solutions
7. Technology Consulting
8. Digital Transformation
9. Software Products & Solutions
10. Other Technology Projects

---

## 3. Project Opportunity Lifecycle

Reuses **`thrive.opportunities`** (`Business Division = Project BD`) and **Prompt 20's 9 canonical stages**—no duplicate pipeline:

| Prompt 20 Canonical Stage | Project BD Operational Meaning |
| :--- | :--- |
| `Qualification` | Inbound/proactive project enquiry validated for commercial relevance. |
| `Requirement Understanding` | Discovery calls & technical/functional scope gathering underway. |
| `Solution / Proposal Preparation` | Solution architecture, effort/commercial sizing, and proposal drafting. |
| `Proposal Submitted` | Approved commercial & scope proposal sent to client. |
| `Discussion / Negotiation` | Scope refinement, commercial terms, and timeline negotiation. |
| `Verbal Confirmation` | Client verbally approved; awaiting PO / SOW sign-off. |
| `Won` / `Lost` / `On Hold` | Closed Project Deal (Final Value + Close Date) / Lost Reason / Deferred. |

Supports multiple distinct Project Opportunities for the same Organisation/Contact and preserves immutable `Original Lead Source`.

---

## 4. Project Enquiry and Lead Generation

Reuses **Prompt 07** Leads and **Prompt 08** attribution across all inbound/outbound channels (Website, Project Landing Pages, Enquiry Forms, Email, WhatsApp, LinkedIn, Social Media, Referrals, Existing Customers, Institutional/Corporate Contacts, Direct Outreach, Tech Partnerships). Unassigned inbound Project BD enquiries enter the approved **Unassigned Queue** for routing to Project BD executives.

---

## 5. Requirement Gathering and Project Discovery

Structured commercial discovery in `thrive.project_opportunity_details` (allowing incomplete fields during early discovery—never forcing premature technical specs):
- **Core Fields:** Project Title & Summary, Project Category, Organisation & Department, Primary Contact & Decision-Maker, Business Problem, Current Process/Existing System, Desired Outcome, Functional Requirements, Technical Requirements, Required Integrations, Expected Users, Data Availability/Sources, Customer Preferred Tech, Hosting/Deployment Expectations, Security/Access Expectations, Expected Timeline, Budget Indication, Procurement Process, Competitors, Key Risks/Dependencies, Estimated Commercial Value, Next Action.
- **Clarity Rule:** Explicitly separates **Customer-Provided Requirements** from **KVJ Proposed Solution Assumptions**.

---

## 6. Project Qualification

Reuses **Prompt 07 & Prompt 20** (`High Potential` / `Medium Potential` / `Low Potential`) with a 10-point Project BD checklist: genuine business need, customer suitability, decision-maker identified, requirement clarity, technical feasibility, internal resource availability, timeline feasibility, budget suitability, commercial viability, and strategic value.  
*Minimum Gate to advance past `Requirement Understanding`:* Business Problem, Project Category, Decision-Maker Contact, and Indicative Scope/Timeline.

---

## 7. Solution and Service Catalogue

Reusable commercial reference (`thrive.project_services` & `thrive.project_service_versions`—not an execution system):
- **Fields:** Service Name, Category, Description, Business Problem Addressed, Typical Deliverables, Target Customer Segment, Indicative Scope, Indicative Timeline, Indicative Reference Pricing *(optional, Admin/CEO-approved)*, Tech/Platform Tags, Active Status, Version History.
- Multiple services can be linked to one Opportunity/Proposal, alongside fully custom solution scopes.

---

## 8. Commercial Models and Pricing

Configurable pricing models in **INR (₹) default**:
`Fixed-Price Project`, `Milestone-Based Quotation`, `Time & Material`, `Hourly / Daily Consulting`, `Monthly Retainer`, `Annual Support Agreement`, `Subscription / Licensing`, `Custom Quotation`.
- Strictly distinguishes **Estimated Project Value**, **Proposed Value**, and **Final Agreed Value**.
- Taxes, payment terms, and assumptions are stored as proposal metadata; accounting, invoicing, and payment reconciliation remain outside THRIVE.

---

## 9. Proposal and Approval Management

Reuses Prompt 20's immutable `proposals`, `proposal_versions`, `commercial_approvals`, and external PDF upload in MVP, extended via **`thrive.project_proposal_details`**:
- Project Scope, Objectives, Proposed Solution, Functional Scope, Technical Approach, Deliverables, Exclusions, Assumptions, Dependencies, Indicative Timeline, Resource Assumptions, Commercial Model, Payment Terms, Support/Maintenance Conditions, Validity, Special Conditions.
- Enforces Prompt 20's commercial approval thresholds without contradictory rules.

---

## 10. Project Partnerships and External Opportunities

Tracks Technology Partners, Referral Partners, Implementation Partners, Consulting Collaborations, Outsourcing, Subcontracting, and Joint Proposals via `thrive.project_opportunity_partners`:
- Links Partner `Organisation` / `Contact` to an Opportunity, recording Referral Source, Partner Contribution, and Proposed Commercial Arrangement—with **zero** commission payout or accounting functionality.

---

## 11. Follow-ups and Activities

Reuses **Prompt 23** shared Activities & Follow-ups (Org research, Decision-maker ID, Outreach, Discovery call, Requirement gathering, Technical discussion, Internal feasibility review, Proposal prep/submission, Negotiation, Follow-up, Closure)—completely separate from KVJ's Task Management application.

---

## 12. Project BD Revenue and Analytics

- **KPIs:** Total Project Leads, Qualified Project Opps, Active Project Pipeline, Stage-wise Distribution, Proposals Submitted, Proposal Conversion Rate, Won/Lost Projects, Win Rate, Average Deal Value, Average Sales Cycle, Revenue by Project Category / Lead Source / Customer Segment / Executive, Monthly & Quarterly Pipeline Trends, Lost Reasons, Follow-up Completion Rate.
- **5 Financial Distinctions:** `Estimated Revenue`, `Proposed Revenue`, `Weighted Forecast` (`Estimated × Probability`), `Confirmed Won Revenue`, and `Collected Cash` (never treating Won as Collected Cash; excluding Lost, On Hold, and incomplete-value deals from active forecasts per Prompt 20).

---

## 13. Main Management Dashboard (CEO View)

Prioritises 6 high-signal Project BD KPIs:
1. Active Project Pipeline
2. Monthly Won Project Revenue
3. Project Category Revenue Split
4. Proposal-to-Win Conversion Rate
5. Weighted Project Forecast
6. Lead-to-Opportunity Conversion Rate

---

## 14. User Roles and Permissions

Reuses **Prompts 05 & 20** (`Own Only` default; strict isolation from Training BD; self-approval prohibited; audited exports):

| Capability | Super Admin | CEO / Management | Project BD Lead | Project BD Exec | Training BD / Others |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Project Service Catalogue** | Full | View | Create / Edit | View | None *(or Read)* |
| **Project Opportunities** | All | All (View/Export) | Div (View/Assign) | Own *(or Div if enabled)* | **None** |
| **Project Proposals** | All | View | Div | Own | **None** |
| **Approve Discounts / Terms** | Yes | Yes | If Authorised *(not own)* | No | **None** |
| **Project Revenue Reports** | All | All | Div | Own | **None** |

---

## 15. Database Conceptual Requirements

All entities reside exclusively in the **`thrive` schema** in the independent Central Database (no `UCT`, no `public`, no SQL/DDL here):
- `thrive.project_categories` (configurable category master)
- `thrive.project_services` & `thrive.project_service_versions`
- `thrive.project_opportunity_details` (1:1 extension of `thrive.opportunities`)
- `thrive.project_proposal_details` (1:1 extension of `thrive.proposals`)
- `thrive.project_opportunity_partners` (lightweight partner linkage on Opportunities)
*(Reuses `organisations`, `departments`, `contacts`, `leads`, `opportunities`, `proposals`, `proposal_versions`, `activities`, `follow_ups`, `campaigns`, `audit_logs`.)*

---

## 16. Strict Operational Boundaries (Explicitly Out of Scope)

Project BD **excludes**: software development task management, developer sprints, source-code repositories, bug/issue tracking, detailed project execution tracking, project timesheets, employee attendance, payroll, resource scheduling/leave, client support ticketing, delivery workflows, accounting/invoicing, and payment reconciliation.

---

## 17. Integrations

Reuses **Prompts 05–20 & 23** (RBAC, Master CRM, Leads/Attribution, Marketing, Communications/Landing Pages/Telegram/WhatsApp/Social, Common Opportunities/Proposals/Approvals, Training BD isolation, and Shared Activities/Follow-ups).

---

## 18. Zero-Cost Feasibility

**₹0 additional software cost**—runs on existing Next.js app, Central Database (`thrive`), `thrive-assets`, and Prompt 20/23 shared modules.

---

## 19. MVP / Phase 2 / Future Roadmap

- **MVP:** Configurable Project Categories, Project Opportunity & Discovery workflow (reusing `thrive.opportunities`), Project Service Catalogue (basic descriptions), Commercial Models metadata, Project Proposal details (reusing Prompt 20 + PDF upload), Qualification checklist, Prompt 23 follow-ups, Project BD & CEO KPIs, RBAC & Training BD isolation, Audit Logs.
- **Phase 2:** Template-based Project Proposal PDF generation, Partner opportunity reporting, multi-version service pricing packages, cohort/sales-cycle analytics.
- **Future:** Automated technical-scoping checklists and predictive deal-win intelligence.

---

## 20. Risks and Mitigations
- **Poor Requirements / Technical Uncertainty:** Mitigated by separating customer requirements from KVJ assumptions and requiring internal feasibility review before `Proposal Submitted`.
- **Unrealistic Budgets / Forecasts:** Mitigated by `Incomplete Value` exclusion, weighted probabilities, and `On Hold` separation.
- **Cross-Division Leakage / Unapproved Discounts:** Mitigated by strict `Project BD` RLS isolation and Prompt 20 server-side commercial approval locks.

---

## 21. Acceptance Criteria
- **AC-PBD-01:** Authorised Project BD user can create/manage Project Opportunities reusing `thrive.opportunities` (`Business Division = Project BD`).
- **AC-PBD-02:** Project discovery captures incomplete early requirements and separates customer input from KVJ assumptions.
- **AC-PBD-03:** Project Service Catalogue supports reusable services and links multiple services to an Opportunity/Proposal.
- **AC-PBD-04:** Pricing models support fixed-price, milestone, T&M, retainer, and custom quotes in INR (₹), distinguishing Estimated, Proposed, and Final Agreed values.
- **AC-PBD-05:** Proposals and Follow-ups reuse Prompt 20 (immutable versions + approvals) and Prompt 23 architectures.
- **AC-PBD-06:** Training BD users have zero access to Project BD Opportunities and financials.
- **AC-PBD-07:** Revenue dashboards separate Estimated, Proposed, Weighted, Confirmed Won, and Collected Cash, excluding Lost/On Hold from active forecasts.
- **AC-PBD-08:** All data stays in `thrive` (zero `UCT`, zero project execution/sprint/timesheet features, ₹0 paid SaaS).

---

## 22. Unresolved Decisions

| # | Question | Business Implication | Recommended Default | Blocks MVP? |
| :--- | :--- | :--- | :--- | :--- |
| **1** | Which Project BD categories should be active at launch? | Determines initial dropdowns and reporting granularity. | Activate **all 10 seeded categories** (admin-toggleable). | No |
| **2** | Should the Project Service Catalogue contain indicative pricing or descriptions only? | Custom software/BI projects vary widely; rigid prices can anchor expectations poorly. | **Descriptions & indicative ranges only** for standard packages (Excel/Power BI), blank/custom for bespoke software. | No |
| **3** | Minimum info required before advancing past `Requirement Understanding`? | Prevents premature proposals without scope clarity. | Require **Business Problem, Project Category, Decision-Maker Contact, and Indicative Timeline**. | No |
| **4** | How should recurring support retainers & annual renewals be represented? | Affects monthly/annual pipeline and Won revenue accuracy. | Create a **linked renewal Opportunity** (`parent_opportunity_id`) per renewal period. | No |
| **5** | Should partner-related Opportunities be tracked in the same pipeline? | Keeps unified forecasting vs. separate partner tracking. | **Yes — same `Project BD` pipeline** with an optional `Partner` tag/link. | No |
| **6** | Which Project BD KPIs should appear on the main CEO dashboard? | Balances executive clarity vs. clutter. | Show **Active Pipeline, Monthly Won Revenue, Category Split, Proposal-to-Win %, Weighted Forecast, Lead-to-Opp %**. | No |

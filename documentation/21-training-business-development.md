# THRIVE — Training Business Development Management

**Document Status:** Planning Stage 21 (Prompt 21)  
**Product:** THRIVE by KVJ Analytics  
**Module:** Training Business Development (`thrive` schema)  
**Primary References:**  
- [05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md)  
- [06-organisation-department-contact-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/06-organisation-department-contact-management.md)  
- [07-crm-lead-generation.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/07-crm-lead-generation.md)  
- [20-sales-business-development.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/20-sales-business-development.md)

---

## 1. Executive Summary

This document defines the **Training Business Development (Training BD)** module of **THRIVE by KVJ Analytics**. Built directly on Prompt 20's common Sales & Opportunity architecture, it provides dedicated commercial workflows for **College & Institutional Training**, **Corporate Training**, **Online Training**, **Professional Programmes**, and **Training Partnerships**—at **₹0 additional SaaS cost** and with **strict exclusion** of LMS, attendance, batch scheduling, and training delivery operations.

---

## 2. Business Objective

Build a repeatable, scalable commercial pipeline for KVJ Analytics' training business to:
- Identify and engage colleges, institutions, corporates, and online learners.
- Track structured training requirements, participant estimates, and pricing models.
- Manage training proposals, negotiations, and expected vs. confirmed revenue by category and channel.

---

## 3. Training BD Structure

Five configurable categories under `Business Division = Training BD`:
- **A. College & Institutional Training:** Engineering, Arts & Science, Management, Polytechnic, Universities, Educational Institutions (Placement Cells & Academic Departments).
- **B. Corporate Training:** IT companies, Private enterprises, SMEs, Corporate HR/L&D, Government/Institutional teams.
- **C. Online Training:** Individual learners, working professionals, students, job seekers, and group cohorts via website, landing pages, email, social, WhatsApp, and Telegram.
- **D. Professional Training Programmes:** Excel & Advanced Excel, Power BI, Data Analytics, Business Intelligence, Python for Data Analytics, Business Automation, and other approved courses.
- **E. Training Partnerships:** Institutional partnerships, delivery partnerships, industry associations, and ed-tech collaborations.

---

## 4. Division-Specific Opportunity Pipeline

Reuses **`thrive.opportunities`** (`Business Division = Training BD`) and **Prompt 20's 9 canonical stages** without creating a duplicate pipeline:

| Prompt 20 Canonical Stage | Training BD Operational Context |
| :--- | :--- |
| `Qualification` | Training Enquiry / Initial Outreach Qualified |
| `Requirement Understanding` | Initial Discussion & Participant/Topic Scoping |
| `Solution / Proposal Preparation` | Training Proposal & Curriculum Outline Prep |
| `Proposal Submitted` | Training Quotation / Proposal Sent |
| `Discussion / Negotiation` | Commercial & Schedule Negotiation |
| `Verbal Confirmation` | Verbal / Principal / HR Confirmation |
| `Won` / `Lost` / `On Hold` | Closed Training Deal (with Value & Date) / Lost Reason / Deferred |

- Preserves immutable `Original Lead Source` and supports multiple distinct Training Opportunities for the same College or Corporate Organisation.

---

## 5. College & Institutional Business Development

- **Outreach Workflow:** Research target college → map Departments (CS, IT, Commerce, Management, Placement Cell) and Contacts (HODs, Placement Officers, Principals, Coordinators) using **Prompt 06 master records** (zero duplication) → outreach & discovery → capture requirements → submit institutional proposal → negotiate & close.
- **College Qualification Data:** Institution Name/Type, Location, Department, Contact & Decision-Maker, Student Audience, Programme Interest, Expected Participant Count, Preferred Delivery Mode, Preferred Dates, Expected Duration, Budget Indication, Institutional Procurement Process, Expected Value, Next Action.

---

## 6. Corporate Training Business Development

- **Target Buyers:** HR, L&D, and Department Heads across IT, BPM, Manufacturing, Financial Services, and SMEs.
- **Requirement Capture:** Company Profile/Industry, Employee Audience & Department, Business Problem & Training Objective, Skills Required, Expected Participants, Delivery Mode, Duration, Preferred Dates, Budget Range, Decision-Maker, Procurement Requirements, Competitors, Expected Deal Value.
- **Engagement Type Tag:** `Standard Programme`, `Customised Programme`, `Department-Specific`, `Organisation-Wide`, or `Recurring Engagement`.

---

## 7. Online Training Business Development

- **Channels:** Website, Published Landing Pages, Organic/Paid Social, WhatsApp Sharing, Email Campaigns, Telegram, Referrals, Direct Enquiries, Existing Customers.
- **Workflow:** Capture enquiry with UTM/Original Lead Source → qualify learner/group interest → propose programme/package → track expected value & commercial purchase confirmation (supporting both individual and group/corporate bulk enquiries).
- **Boundary:** No student enrolment ops, LMS, course delivery, or batch scheduling.

---

## 8. Training Programme & Service Catalogue

Central reusable catalogue (`thrive.training_programmes` + `thrive.training_programme_versions`):
- **Fields:** Programme ID, Name, Category, Subject Area, Description, Target Audience, Delivery Mode (`Online Live`, `Online Self-Paced`, `On-Campus`, `On-Site Corporate`, `Hybrid`, `Workshop`, `Short-Term Programme`, `Customised`), Standard Duration, **Indicative Reference Pricing** *(stored as versioned reference; final deal pricing is quoted per Proposal)*, Min/Max Participants, Standard Deliverables, Active Status, Version, Notes.
- **Purpose:** Eliminates re-typing programme descriptions on Opportunities and Proposals—strictly commercial reference, not an LMS.

---

## 9. Commercial Models and Pricing

- **Supported Models (Configurable, INR ₹ Default):**
  - *Institutional:* Per Participant, Per Day, Per Programme, Fixed Institutional Package, Custom Quotation.
  - *Corporate:* Per Participant, Per Training Day, Fixed Engagement Fee, Department Package, Customised Pricing.
  - *Online:* Individual Course Fee, Programme Package, Group Package, Bulk Pricing.
  - *Partnerships:* Revenue Share, Fixed Service Fee, Per-Participant Arrangement.
- **Governance:** Tracks Quoted Value vs. Final Agreed Value, Taxes/Payment Terms as metadata, and enforces Prompt 20 discount/approval rules. Invoicing and payment collection remain outside THRIVE.

---

## 10. Proposal Management

Reuses Prompt 20's `proposals` and `proposal_versions` (immutable once submitted; external PDF upload in MVP) extended with training-specific fields (`training_proposal_details`):
- Linked Training Programme(s), Training Objectives, Target Participants, Duration, Delivery Mode, Curriculum/Topic Outline, Proposed Date Range, Estimated Trainer Count, Deliverables, Quotation, Taxes, Payment Terms, Validity, and Special Conditions.

---

## 11. Opportunity Qualification

Reuses Prompt 07 & Prompt 20 qualification (`High Potential` / `Medium Potential` / `Low Potential`) with a 10-point Training BD checklist: genuine need, customer suitability, decision-maker identified, audience identified, topic/scope clear, participant count known, budget indication, timeline feasible, delivery mode feasible, and commercial viability.

---

## 12. Activities and Follow-ups

Reuses **Prompt 23** shared Activities & Follow-ups (College research, HOD/Placement contact, Discovery meeting, Proposal prep/submission/follow-up, Negotiation, Confirmation, Partnership discussion)—no separate task management system.

---

## 13. Training Revenue and Analytics

- **Institutional KPIs:** Colleges Identified, Contacted, Institutional Enquiries, Qualified Opps, Proposals Submitted, Won Deals, Expected & Confirmed Institutional Revenue, `College-to-Opp Rate`.
- **Corporate KPIs:** Corporate Leads, Opps, Proposals, Won Deals, Expected & Confirmed Corporate Revenue, Average Corporate Deal Value.
- **Online KPIs:** Online Enquiries, Qualified Online Leads, Confirmed Online Sales, `Enquiry-to-Sale Rate`, Revenue by Programme & Channel.
- **Overall Training BD:** Active & Weighted Pipeline, Monthly Expected vs. Won Revenue, Revenue by Category & Channel, Win Rate, Average Sales Cycle, Lost Reasons, Follow-up Completion Rate.
- **Financial Integrity:** Strictly separates `Estimated`, `Weighted Forecast`, `Confirmed Won`, and `Collected Cash`; participant counts are never conflated with confirmed revenue.

---

## 14. Team Permissions and RBAC

Following **Prompts 05 & 20** (`Own Only` default; Training BD isolated from Project BD; self-approval prohibited):

| Capability | Super Admin | CEO / Management | Training BD Lead | Training BD Exec | Project BD / Others |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Training Catalogue** | Full | View | Create / Edit | View | None *(or Read)* |
| **Training Opportunities** | All | All (View/Export) | Div (View/Assign) | Own *(or Div if enabled)* | **None** |
| **Training Proposals** | All | View | Div | Own | **None** |
| **Approve Discounts/Terms** | Yes | Yes | If Authorised *(not own)* | No | **None** |
| **Training Revenue Reports** | All | All | Div | Own | **None** |

---

## 15. Module Integration Contracts
Reuses **Prompts 05–08** (RBAC, Orgs/Depts/Contacts, Leads/Attribution, Campaigns), **Prompts 12–19** (Email, Creatives, Landing Pages, Telegram Bot/Mini App, WhatsApp, Social/Ads), **Prompt 20** (Common Opportunities/Proposals/Approvals), and **Prompt 23** (Activities/Follow-ups).

---

## 16. Database Conceptual Requirements

All entities belong exclusively to the **`thrive` schema** in the independent Central Database (no `UCT`, no `public`, no SQL/DDL here):
- `thrive.training_programmes` & `thrive.training_programme_versions` (catalogue & indicative pricing versions).
- `thrive.training_opportunity_details` (1:1 extension of `thrive.opportunities` storing `training_category`, `programme_id`, `expected_participants`, `delivery_mode`, `engagement_type`, `preferred_dates`, `procurement_notes`—avoiding one-table-per-category bloat).
- `thrive.training_proposal_details` (1:1 extension of `thrive.proposals` for curriculum/duration/trainer-count metadata).
*(Reuses `organisations`, `departments`, `contacts`, `leads`, `opportunities`, `proposals`, `activities`, `follow_ups`, `campaigns`, `audit_logs`.)*

---

## 17. Operational Boundaries (Explicitly Out of Scope)
THRIVE Training BD **excludes**: student attendance, trainer attendance, batch timetables, academic records, LMS, course content delivery, student progress, exams, trainer payroll, training delivery ops, batch management, employee attendance, accounting/invoicing, and payment reconciliation.

---

## 18. Zero-Cost Feasibility
**₹0 additional software cost**—built entirely on existing Next.js, Central Database (`thrive`), `thrive-assets`, and Prompt 20/23 shared modules.

---

## 19. MVP / Phase 2 / Future Roadmap
- **MVP:** Training BD categories, College/Corporate/Online opportunity workflows, Training Service Catalogue (with indicative pricing), Training Opportunity & Proposal details (reusing Prompt 20), Training qualification checklist, Prompt 23 follow-ups, Training BD dashboard & analytics, RBAC & audit logs.
- **Phase 2:** Multi-tier pricing packages, template-based Training Proposal PDF generation, institutional relationship insights, enhanced Partnership tracking.
- **Future:** Demand forecasting and automated training-enquiry nurturing.

---

## 20. Dependencies
- **Prompts 05, 06, 07, 08, 20, 22, 23:** RBAC, Master CRM, Leads, Campaigns, Common Sales/Proposals/Approvals, Project BD isolation, Shared Activities/Follow-ups, and external LMS/Task Management boundaries.

---

## 21. Risks and Mitigations
- **Long Institutional Cycles / Unclear Participant Counts:** Mitigated by `On Hold` stage separation, `Incomplete Value` forecast exclusion, and periodic follow-up reminders.
- **Cross-Division Leakage / Confused Cash vs. Won Revenue:** Mitigated by strict `Training BD` RLS isolation and explicit revenue column labels.
- **Admin Overhead:** Mitigated by reusable Training Programme Catalogue templates.

---

## 22. Acceptance Criteria
1. **AC-TBD-01:** Authorised Training BD user can create/manage College, Corporate, and Online Training opportunities reusing Prompt 20 `thrive.opportunities`.
2. **AC-TBD-02:** Training Service Catalogue entries can be maintained and linked to Opportunities/Proposals without re-entering details.
3. **AC-TBD-03:** Training commercial models support per-participant, per-day, fixed, and custom quotations in INR (₹).
4. **AC-TBD-04:** Proposals and Follow-ups reuse Prompt 20 and Prompt 23 architectures with immutable submitted proposal versions.
5. **AC-TBD-05:** Project BD users have zero access to Training BD opportunities and financials.
6. **AC-TBD-06:** Won Training deals require Prompt 20 closure details; dashboards separate Estimated, Weighted, Won, and Collected Cash.
7. **AC-TBD-07:** Zero LMS, attendance, timetable, or delivery features exist; all data stays in `thrive` at ₹0 extra SaaS cost.

---

## 23. Unresolved Decisions (With Recommended Defaults)
1. **Initial Launch Categories:** *Default:* Activate `College & Institutional`, `Corporate`, `Online`, and `Professional Programmes` at MVP launch; keep `Training Partnerships` configurable as a category. *(Implication: covers all immediate revenue streams without extra UI clutter.)*
2. **Catalogue Pricing Role:** *Default:* Store **indicative reference pricing** in the Catalogue, allowing custom final pricing per Proposal. *(Implication: prevents rigid pricing blocks during institutional/corporate negotiations.)*
3. **Minimum Institutional Qualification:** *Default:* Require Programme Interest, Estimated Participant Range, Delivery Mode, and Primary Decision-Maker/HOD Contact before moving past `Requirement Understanding`.
4. **Recurring Engagements:** *Default:* Create a **new linked Opportunity** (`parent_opportunity_id` or `engagement_type = Recurring`) for each annual/semester renewal so monthly/annual revenue forecasting remains accurate.
5. **Main Management Dashboard KPIs:** *Default:* Display `Training Active Pipeline`, `Monthly Won Training Revenue`, `College vs. Corporate vs. Online Split`, and `Training Win Rate` on the CEO dashboard.

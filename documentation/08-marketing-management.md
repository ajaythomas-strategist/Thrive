# THRIVE — Marketing Management Module

**Document Status:** Planning Stage 08 (Prompt 08)  
**Product:** THRIVE by KVJ Analytics  
**Module:** Marketing Management (`thrive` schema)  
**Primary References:**  
- [01-product-vision.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/01-product-vision.md)  
- [02-complete-business-requirements.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/02-complete-business-requirements.md)  
- [03-technical-architecture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/03-technical-architecture.md)  
- [04-central-database-architecture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/04-central-database-architecture.md)  
- [05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md)  
- [06-organisation-department-contact-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/06-organisation-department-contact-management.md)  
- [07-crm-lead-generation.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/07-crm-lead-generation.md)

---

## 1. Business Objectives

The **Marketing Management Module** is the central planning, orchestration, and attribution hub for **THRIVE by KVJ Analytics**. Designed for a lean team operating on a **zero-additional-cost** v1 model, it enables KVJ Analytics to plan marketing initiatives, coordinate multi-channel campaigns, segment CRM audiences without duplicating data, track attribution cleanly into Leads and Opportunities, and measure commercial effectiveness across all service lines:

- College and institutional training
- Corporate training
- Online training programmes
- Data Analytics and Business Intelligence services
- Excel and business process automation
- Software products and solutions
- Technology consulting and new business projects

> **Module Boundaries:** Marketing Management handles **planning, campaign orchestration, audience segmentation, calendar visibility, references, approvals, and attribution analytics**. Detailed execution tools reside in their own dedicated modules: HTML email design (Prompt 11), email campaign sending (Prompt 12), poster/creative studio (Prompt 13), landing pages (Prompts 14–15), and detailed follow-ups/tasks (Prompt 23).

---

## 2. Marketing Planning Requirements

- **Hierarchical Planning Cadence:** Support **Annual**, **Quarterly**, and **Monthly** Marketing Plans, each containing an objective, target Business Division (`Training BD`, `Project BD`, or `Cross-Division`), promoted services/products, target budget (including `0` for organic plans), owner, and status.
- **Plan-to-Campaign Linkage:** A Marketing Plan groups one or more Campaigns so leadership can track progress against quarterly/monthly goals.
- **Expected Outcomes:** Plans and Campaigns capture target lead counts and target opportunity conversions to compare planned vs. actual performance.
- **No Task Management Duplication:** Marketing Plans track high-level campaign schedules and milestones only—not granular employee to-dos (handled in Prompt 23).

---

## 3. Campaign Lifecycle and Fields

### 3.1 Campaign Lifecycle States
`Draft` → `Planned` → `Approved` *(only when required by governance)* → `Scheduled` → `Active` → `Paused` → `Completed` / `Cancelled`.

### 3.2 Campaign Fields
| Field | Requirement | Notes |
| :--- | :--- | :--- |
| **Campaign ID & Name** | System ID + **Mandatory** Name | Unique ID (e.g., `CMP-2026-001`) and descriptive title. |
| **Marketing Plan** | Optional | Links campaign to an Annual/Quarterly/Monthly plan. |
| **Objective** | **Mandatory** | e.g., Lead Generation, Brand Awareness, Webinar Registration, Reactivation. |
| **Target Audience / Segment** | **Mandatory** | Links to saved Audience Segment or audience tags. |
| **Promoted Service / Product** | **Mandatory** | Training or Project service line(s) + Business Division. |
| **Marketing Channel(s)** | **Mandatory** | One or more channels from the Channel Master. |
| **Campaign Owner** | **Mandatory** | Active THRIVE user responsible for results. |
| **Start Date & End Date** | **Mandatory** (Start); Optional (End) | End date must be `>=` Start date. |
| **Planned Budget & Actual Spend** | Optional (Default `0`) | Supports zero-budget organic campaigns; currency in INR (configurable). |
| **Expected Leads & Conversions** | Optional | Target metrics for plan vs. actual tracking. |
| **Actual Leads & Conversions** | System-computed | Derived strictly from verified attribution links. |
| **Asset References** | Optional | Links to Landing Page(s) (Prompts 14–15), Email Campaign(s) (Prompt 12), Creative Asset(s) (Prompt 13). |
| **UTM Parameters** | System-generated / Editable | `utm_source`, `utm_medium`, `utm_campaign` (auto-slugged from Campaign ID/Name). |
| **Campaign Notes & Results** | Optional | Qualitative learnings, post-campaign summary. |

---

## 4. Channel Master

A configurable Channel Master categorises every channel by **Acquisition Type** (`Organic`, `Referral`, `Direct`, `Paid`):

| Channel | Default Category | Channel | Default Category |
| :--- | :--- | :--- | :--- |
| Website | `Organic` / `Direct` | Google Business Profile | `Organic` |
| SEO | `Organic` | Events & Seminars | `Direct` / `Organic` |
| Email Marketing | `Direct` | College Outreach | `Direct` |
| LinkedIn | `Organic` *(or Paid)* | Corporate Outreach | `Direct` |
| Facebook | `Organic` *(or Paid)* | Referrals | `Referral` |
| Instagram | `Organic` *(or Paid)* | Direct Marketing | `Direct` |
| YouTube | `Organic` | Paid Advertising *(Future)* | `Paid` |
| Telegram | `Organic` / `Direct` | Other | Configurable |
| WhatsApp Sharing | `Direct` | | |

Campaigns may associate **multiple channels** (e.g., a webinar promoted via `LinkedIn` + `Email Marketing` + `Telegram` + `College Outreach`), with UTM parameters distinguishing channel-level traffic.

---

## 5. Audience Segmentation

THRIVE **never** creates a second Organisation or Contact database. Audience Segments are **dynamic filter definitions** (or snapshotted campaign recipient lists) querying Prompt 06/07 CRM records while enforcing Prompt 05 RBAC:

- **Supported KVJ Analytics Audience Groups:** Colleges & Universities, Training Institutions, Corporate Organisations, HR & L&D Departments, Business Owners, Working Professionals, Students & Graduates, Existing Customers, Prospective Customers, and Other Segments.
- **Segmentation Criteria:** Organisation Type, Department, Contact Designation/Category, City/State/Country, Service Interest, Lead Status, Relationship Status, and **Consent / Email Opt-Out Status** (`email_opt_out = false` mandatory for email outreach).
- **Reusability:** Saved segments can be reused across multiple campaigns and passed to Email Campaign Execution (Prompt 12), dynamically reflecting updated CRM records and opt-outs.

---

## 6. Marketing Calendar

A unified **Marketing Calendar** (Month / Week / List views) aggregates scheduled dates across modules without duplicating Prompt 23 task scheduling:
- Planned and Active Campaign start/end spans
- Scheduled Email Campaigns (Prompt 12)
- Planned Social Media publication dates
- Events, Webinars, and Seminars
- Landing Page launch dates (Prompts 14–15)

Clicking any calendar entry navigates directly to the underlying Campaign, Email Campaign, or Landing Page record.

---

## 7. Content and Asset References

Marketing Campaigns act as the **commercial folder** linking to deliverables created in specialised modules:
- **Email Templates** (designed in Prompt 11) & **Email Campaigns** (executed in Prompt 12)
- **Posters & Social Creatives** (designed in Prompt 13)
- **Landing Pages** (built & published in Prompts 14–15)
- **Promotional Copy, Videos, Brochures & Downloadables** (stored/referenced as links or approved assets)

Campaigns track asset approval status and reuse without duplicating the underlying editors.

---

## 8. Approval and Governance

To keep a small team agile:
- **Zero-Budget / Routine Organic Campaigns:** **No formal approval gate** required—Marketing Team can move `Draft` → `Planned` → `Scheduled` → `Active` directly.
- **Approval Required When:**
  1. Planned Budget `> 0` (any direct financial spend).
  2. Paid Advertising channel is selected (future phase).
  3. Campaign involves external/sensitive brand claims or executive-flagged audiences (configurable toggle).
- **Approval Flow:** Marketing submits `Planned` → `Pending Approval` → **CEO / Management** or **Super Admin** approves (`Approved`) or returns with comments (`Draft`).

---

## 9. Lead Attribution Rules

Integrated with Prompt 07 ([07-crm-lead-generation.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/07-crm-lead-generation.md)):
- **Immutable Original Attribution:** A Lead's `original_lead_source` and first-touch `original_campaign_id` are **never overwritten** when the Lead is updated, reassigned, or engages with later campaigns.
- **Latest / Multi-Touch Tracking:** Subsequent interactions (e.g., submitting a second landing page or clicking a newsletter) record a `campaign_touchpoint` and update `latest_lead_source` / `latest_campaign_id`.
- **Generated vs. Influenced:**
  - **Leads Generated:** Leads whose **first-touch** (`original_campaign_id`) is this Campaign.
  - **Leads Influenced:** Leads that touched this Campaign *after* already existing in THRIVE.
- **Evidence Requirement:** Attribution is only recorded when supported by explicit evidence (UTM parameters on Landing Page submission, Email Campaign link/reply linkage, or explicit manual selection on Lead creation).
- **Ref Passing:** Landing Page URLs generated from a Campaign automatically append `?utm_source=...&utm_medium=...&utm_campaign=...` so Prompt 14/15 forms capture attribution seamlessly.

---

## 10. Marketing KPIs and Formulas

| Metric | Definition & Formula | Phase |
| :--- | :--- | :--- |
| **Campaign Count / Active Campaigns** | Count of Campaigns by status in period. | **MVP** |
| **Campaign Spend** | Sum of `actual_spend` recorded on Campaigns. | **MVP** |
| **Leads Generated** | Count of non-duplicate Leads with `original_campaign_id = Campaign`. | **MVP** |
| **Leads Influenced** | Count of distinct Leads with a non-first-touch `campaign_touchpoint` for Campaign. | **Phase 2** |
| **Qualified Leads** | Count of Campaign-generated Leads reaching `Qualified` or `Converted`. | **MVP** |
| **Lead Conversion Rate** | `(Converted Leads from Campaign / Leads Generated by Campaign) × 100`. | **MVP** |
| **Opportunities Attributed** | Count of Opportunities converted from Campaign-generated Leads. | **MVP** |
| **Expected & Actual Revenue** | Sum of Expected Value (open Opps) and Won Value (`Closed Won` Opps) linked to Campaign-generated Leads. | **MVP** |
| **Cost Per Lead (CPL)** | `Actual Spend / Leads Generated` — **only calculated when `Actual Spend > 0` and `Leads Generated > 0`**. | **MVP** *(conditional)* |
| **Campaign ROI** | `((Actual Won Revenue - Actual Spend) / Actual Spend) × 100` — **only calculated when `Actual Spend > 0` and reliable revenue attribution exists**. | **Phase 2** *(conditional)* |
| **Channel & Audience Performance** | Leads Generated, Qualified %, and Won Revenue grouped by Channel / Audience Segment. | **MVP / Phase 2** |

> **Zero-Cost Metric Rule:** For zero-budget organic campaigns (`Actual Spend = 0`), CPL and ROI **must never** divide by zero or display inflated percentages; instead, display `"Zero-Spend (Organic)"`.

---

## 11. Zero-Cost Marketing Support

THRIVE actively supports KVJ Analytics' zero-additional-cost growth channels:
- Organic LinkedIn, Instagram, Facebook, and YouTube content plans
- Consented Email Newsletters (via user Gmail/Outlook within daily quotas)
- Website & SEO promotion + Google Business Profile updates
- Telegram community & Bot API outreach + WhatsApp (`wa.me`) sharing
- Referral campaigns, free webinars/seminars, and direct College/Corporate outreach

Teams can optionally log **manual hours spent** and **direct offline expenses** (e.g., event printouts) to understand true effort without requiring paid marketing SaaS.

---

## 12. Advertising Future Readiness

- **v1 Behaviour:** Paid advertising APIs (**Meta Ads**, **Google Ads**, **LinkedIn Ads**) are **disabled**. Users may log manual campaign records, manual spend, and UTM-tracked results.
- **Future Dependencies Documented:** Activating automated ad sync in future phases will require verified Ad Manager accounts, OAuth app reviews, strict API quota handling, ad-account spend permissions, and **explicit Super Admin approval** before any paid API or ad spend is connected.

---

## 13. Permissions and Audit

Following Prompt 05 RBAC (with `Own Only` default visibility where applicable, and Training BD / Project BD data isolation):

| Action | Super Admin | CEO / Management | Marketing Team | Sales / Training BD / Project BD |
| :--- | :--- | :--- | :--- | :--- |
| **View Campaigns & Calendar** | All | All | All | Active / Published only |
| **Create / Edit / Pause / Close** | All | None | All (Own/Team) | None |
| **Approve Paid / Sensitive Campaigns** | Yes | Yes | None | None |
| **Delete / Archive** | All | None | Own Drafts/Archived | None |
| **Configure Channels & Governance** | Yes | None | None *(or Admin-granted)* | None |
| **Export Campaign Reports** | All | All | Marketing Reports | None |

- **Notifications:** Triggered for Campaign assignment, Approval request, Approval/Rejection decision, Campaign start/end reminders, and milestone/completion summaries.
- **Immutable Audit Logs (`thrive.audit_logs`):** Records campaign creation, budget/spend edits, approval decisions, status changes (`Active`, `Paused`, `Completed`, `Cancelled`), and report exports.

---

## 14. Conceptual Entity Relationships

All entities belong exclusively to the **`thrive` schema** in the independent Central Database (zero `UCT` dependency, zero `public` schema tables, no SQL/DDL here):
- `thrive.marketing_plans` → groups multiple `thrive.campaigns`.
- `thrive.campaigns` → links to `thrive.marketing_channels` (many-to-many via `campaign_channels`), `thrive.audience_segments`, `thrive.users` (owner, approver), and references `landing_pages`, `email_campaigns`, and `creative_assets`.
- `thrive.campaign_touchpoints` → links `leads` to `campaigns` with `touch_type` (`first_touch` vs. `subsequent_touch`), UTM data, and timestamp.
- `thrive.marketing_channels` → configurable channel master (`Organic`, `Referral`, `Direct`, `Paid`).

---

## 15. MVP / Phase 2 / Future Classification & Commercial Feasibility

### 15.1 Phase Classification
- **MVP:** Campaign CRUD & lifecycle, Channel Master, UTM generation, basic Audience Segmentation (CRM filter-based), Campaign-to-Lead first-touch attribution, manual spend logging, lightweight Approval for paid campaigns, and core Campaign KPIs (Leads, Qualified, Converted, Won Revenue).
- **Phase 2:** Annual/Quarterly Marketing Plans, visual Marketing Calendar, multi-touch `Leads Influenced` tracking, saved reusable Audience Segments, manual time/effort logging, and Channel/Audience comparison dashboards.
- **Future Enhancement:** Automated Meta Ads, Google Ads, and LinkedIn Ads API sync (only after paid ad spend and Admin approval).

### 15.2 Commercial Feasibility
For KVJ Analytics' small team, focusing MVP on **organic/direct campaigns + UTM-linked landing pages + email outreach** generates measurable enquiries at **zero additional cost**. Campaign planning, UTM generation, and lead attribution are automated in THRIVE, while content posting and relationship outreach remain human-led until volume justifies further automation.

---

## 16. Dependencies on Other THRIVE Modules
- **Prompt 05 (Auth & RBAC):** Role permissions, approvals, and division isolation.
- **Prompt 06 & 07 (CRM & Leads):** Audience segmentation source data and Lead/Opportunity attribution.
- **Prompts 11 & 12 (Email Templates & Campaigns):** Email execution and template references.
- **Prompt 13 (Creative Studio):** Poster and social creative asset references.
- **Prompts 14 & 15 (Landing Pages):** Campaign landing page references and UTM capture.
- **Prompt 23 (Follow-ups & Activities):** Operational execution tasks remain in Prompt 23.

---

## 17. Open Decisions
1. **Default Approval Threshold:** Confirm whether *any* budget `> ₹0` requires CEO/Super Admin approval, or if a small discretionary threshold (e.g., `₹5,000`) is preferred.
2. **Campaign Visibility for BD Teams:** Should Training BD and Project BD executives see *all* active Marketing campaigns, or only campaigns targeting their division?
3. **Calendar Scope in MVP:** Confirm whether a simple list-based campaign schedule is sufficient for MVP while deferring the full visual drag/click Marketing Calendar to Phase 2.

# THRIVE — Revenue, Business Analytics & Management Dashboards

**Document Status:** Planning Stage 24 (Prompt 24)  
**Product:** THRIVE by KVJ Analytics  
**Module:** Revenue, Business Analytics & Management Dashboards (`thrive` schema)  
**Primary References:**  
- [05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md)  
- [07-crm-lead-generation.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/07-crm-lead-generation.md)  
- [08-marketing-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/08-marketing-management.md)  
- [19-advertising-social-media-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/19-advertising-social-media-management.md)  
- [20-sales-business-development.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/20-sales-business-development.md)  
- [21-training-business-development.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/21-training-business-development.md)  
- [22-project-business-development.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/22-project-business-development.md)  
- [23-activities-follow-ups.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/23-activities-follow-ups.md)

---

## 1. Business Analytics Objectives

Give KVJ Analytics leadership and commercial teams reliable, decision-useful visibility across the entire revenue lifecycle: lead generation volume and channel quality, qualification and proposal conversion, active and weighted pipeline, confirmed won revenue, division-level performance (**Training BD** vs. **Project BD**), and follow-up execution discipline—without vanity metrics or accounting overlap.

---

## 2. Executive Dashboard (CEO / Management)

Recommended clean, scannable layout (Top KPI Strip → Division Comparison → Funnel & Pipeline Charts → Execution Health):
- **A. Revenue:** Monthly Won Revenue, Quarterly Won Revenue, YTD Won Revenue *(Indian FY)*, Active Pipeline Value, Weighted Pipeline Forecast, Collected Cash *(`N/A` unless verified external source connected)*, Revenue by Business Division.
- **B. Lead Generation:** Total New Leads, Qualified Leads, Lead-to-Opportunity Conversion Rate, Top Sources, Top Campaigns, Leads by Division.
- **C. Sales Performance:** Active Opportunities, Proposals Submitted, Won/Lost Opportunities, Win Rate, Proposal-to-Win Conversion, Average Deal Value, Average Sales Cycle.
- **D. BD Execution:** Overdue Follow-ups, Follow-up Completion Rate, Inactive Opportunities, Opportunities Missing Next Follow-up, Activities Completed.
- **E. Division Comparison:** Side-by-side `Training BD` vs. `Project BD` cards using identical definitions.

---

## 3. Revenue Definitions and Financial Integrity

Reusing **Prompt 20**'s five strict financial tiers:

| Tier | Source & Eligibility | Exclusions & Integrity Rules |
| :--- | :--- | :--- |
| **1. Estimated Revenue** | `estimated_deal_value` on active Opportunities | Never treated as confirmed revenue; excludes `Lost`, `On Hold`, and `Incomplete Value` deals. |
| **2. Proposed Revenue** | `commercial_value` on latest active/submitted `Proposal` | Never treated as Won Revenue; avoids double-counting multiple versions of the same Proposal. |
| **3. Weighted Forecast** | `Estimated Deal Value × Stage Probability` on active Opps | Excludes `Lost`, `On Hold`, and `Incomplete Value`; explicitly labelled as an estimate. |
| **4. Confirmed Won Revenue** | `final_deal_value` on `Won` Opportunities (`actual_close_date`) | Requires Prompt 20 closure details; recurring renewals counted via separate linked renewal Opportunities. |
| **5. Collected Cash** | Verified external payment/accounting feed *(none in MVP)* | **Never** inferred from `Won` status; displays **`Not Available (N/A)`** (never `0`) until an approved source exists. |

---

## 4. Pipeline Analytics

Tracks Total & Active Opportunities, Stage-wise Count & Value, Weighted Pipeline, breakdown by Division / Category / Owner / Lead Source / Customer Segment / Expected Close Month / Creation Month, and Won/Lost/On Hold distribution. Explicitly separates **current live pipeline snapshots** from **historical pipeline movement** (Phase 2).

---

## 5. Marketing Analytics

Reuses **Prompts 08 & 19**: Leads, Qualified Leads, Opportunities, and Won Revenue by Channel & Campaign; Campaign Spend; `Cost per Lead (Actual Spend / Attributed Leads)` & `Cost per Qualified Lead` *(only when `Actual Spend > 0`)*; Organic vs. Paid split; Landing Page & Email engagement metrics. Strictly separates **Platform-Reported** numbers from **THRIVE CRM-Verified** outcomes, preserves immutable `Original Lead Source`, and displays `N/A` when cost or attribution data is incomplete.

---

## 6. Training BD & Project BD Analytics

- **Training BD (Prompt 21):** College/Corporate/Online/Programme Opportunities, Active Training Pipeline, Monthly Won Training Revenue, Win Rate, Revenue by Training Category/Programme/Source, Average Deal Value, Sales Cycle, Follow-up Completion. *Participant counts remain strictly separate from revenue.*
- **Project BD (Prompt 22):** Project Leads, Qualified Opps, Active Project Pipeline, Monthly Won Project Revenue, Revenue by Project Category/Service/Executive, Proposal-to-Win %, Win Rate, Lost Reasons, Follow-up Completion.
- Both enforce strict **Training BD vs. Project BD data isolation**.

---

## 7. Lead Generation and Conversion Funnel

Canonical funnel: `Lead Created → Qualified Lead → Opportunity Created → Proposal Submitted → Won / Lost`.
- **Cohort Consistency:** Conversion rates use matching creation-period cohorts (e.g., `Converted Leads from Cohort / Total Non-Duplicate Leads in Cohort × 100`) to avoid distorted >100% ratios.
- **Edge Cases:** Disqualified Leads exit funnel; direct Opportunities from existing Customers are tracked separately from Lead-converted Opportunities; multiple Opportunities from one Organisation each count distinctly.

---

## 8. Customer, Team & Activity Analytics

- **Customer Insights (RBAC-scoped):** Active Organisations, New vs. Existing Customers, Repeat Business, Revenue by Organisation/Segment, Dormant Customers, Renewal Opportunities.
- **Team Performance:** Leads Assigned/Qualified, Opps Created, Proposals Submitted, Won Deals & Revenue, Weighted Pipeline, Win Rate, Avg Deal Value, Follow-up Completion Rate, Overdue Follow-ups, Inactive Opps. *(Never rank employees solely by raw activity or lead counts.)*
- **Activity & Follow-up Analytics (Prompt 23):** Reuses exact Prompt 23 denominators; analytics never auto-mutate Lead/Opportunity statuses.

---

## 9. Reporting Filters, Financial Year & Currency

- **15 Standard Filters:** Date Range, Month, Quarter, Financial Year, Business Division, Lead Source, Campaign, Customer Segment, Opportunity Stage, Opportunity Category, Training Category, Project Category, Assigned User, Organisation, Contact.
- **Currency & FY:** **INR (₹) default**; **Indian Financial Year (1 April – 31 March)** alongside Calendar Year and Custom ranges. Never converts or sums mixed currencies without an approved FX policy.
- **Exports:** CSV exports governed by Prompt 05 RBAC and logged in `thrive.audit_logs`.

---

## 10. Data Quality and KPI Governance

| KPI Name | Formula (Numerator / Denominator) | Data Source | Exclusions / Limitations |
| :--- | :--- | :--- | :--- |
| **Won Revenue** | `SUM(final_deal_value)` where `stage = Won` | `thrive.opportunities` | Excludes `Proposed`/`Estimated`; not cash collected. |
| **Weighted Forecast** | `SUM(estimated_value × probability)` | `thrive.opportunities` | Excludes `Won`, `Lost`, `On Hold`, `Incomplete Value`. |
| **Win Rate (%)** | `Won Opps / (Won Opps + Lost Opps) × 100` | `thrive.opportunities` | Excludes open & `On Hold` deals. |
| **Lead-to-Opp (%)** | `Converted Leads / Non-Duplicate Leads × 100` | `thrive.leads` | Cohort-based; excludes `Merged`/spam. |
| **CPL (₹)** | `Actual Spend / Campaign-Sourced Leads` | `campaigns` + `leads` | Displays `N/A` if `Actual Spend = 0` or missing. |
| **Follow-up Completion (%)** | `Completed / (Completed + Overdue + Past-Due Cancelled) × 100` | `thrive.follow_ups` | Excludes future-due `Pending` items. |

- **Data-Quality Indicators:** Surface explicit warnings for Missing Lead Source, Missing Deal Value, Incomplete Proposals, Missing Closure Dates, Stale Leads (>7d), and Missing Next Follow-up—**never** silently replacing missing values with `0`.

---

## 11. Dashboard Access and RBAC

Follows **Prompt 05**:
- **CEO / Management & Super Admin:** Authorised company-wide summaries & audited exports.
- **Training BD / Project BD:** Strictly isolated to their own division's analytics (`Own Only` default, or `Division` if configured).
- **Marketing:** Marketing, Campaign, and Lead-funnel analytics (no restricted cross-division financials).
- Dashboards never bypass underlying RLS or expose private Gmail/Outlook mailboxes.

---

## 12. Technical, Database & Zero-Cost Feasibility

- **Architecture (`thrive` schema only; zero `UCT`, zero `public`, no SQL/DDL here):** Server-side aggregated SQL/PostgREST queries and lightweight PostgreSQL views backed by composite indexes (`division`, `stage`, `owner_id`, `actual_close_date`, `created_at`). Short-TTL caching (e.g., 5-min in-memory/HTTP cache) for Executive summary cards.
- **Zero-Cost:** **₹0 additional software cost**—no separate data warehouse or paid BI tool in MVP; respects Supabase Free-tier query/connection limits without promising unlimited concurrency before load testing.

---

## 13. MVP / Phase 2 / Future

- **MVP:** CEO Executive Dashboard, Revenue & Pipeline KPIs, Lead Funnel, Training BD Dashboard, Project BD Dashboard, Marketing Source/Campaign Summary, Activity & Follow-up Summary, Date/FY/Division Filters, Permission-Controlled CSV Exports, KPI Governance & Data Quality flags.
- **Phase 2:** Cohort retention/conversion analytics, historical pipeline movement snapshots, customer profitability indicators (if cost data exists), advanced multi-touch attribution, and scheduled weekly management digest.
- **Future:** Predictive forecasting, AI-assisted insights, anomaly detection, and next-best-action recommendations.

---

## 14. Risks and Mitigations
- **Double-Counting / Inflated Revenue:** Mitigated by `Won`-only closure rules, `Incomplete Value` exclusion, and `N/A` for Collected Cash.
- **Cross-Division Leakage:** Mitigated by RLS & BFF division scoping on every analytical query.
- **Slow Heavy Aggregations:** Mitigated by date-bounded queries, composite indexes, pagination on drill-downs, and short-TTL caching.

---

## 15. Acceptance Criteria
- **AC-ANA-01:** Executive Dashboard displays Monthly/Quarterly/YTD (Indian FY) Won Revenue, Active Pipeline, Weighted Forecast, and `N/A` for Collected Cash.
- **AC-ANA-02:** Estimated, Proposed, Weighted, Confirmed Won, and Collected Cash values remain strictly separated.
- **AC-ANA-03:** Training BD and Project BD dashboards enforce strict division isolation per Prompt 05 RBAC.
- **AC-ANA-04:** Marketing analytics separate Platform-Reported metrics from CRM-Verified outcomes and show `N/A` for zero-spend CPL/ROI.
- **AC-ANA-05:** Missing/incomplete values are flagged rather than silently converted to `0`.
- **AC-ANA-06:** CSV exports enforce RBAC and write to `thrive.audit_logs`.
- **AC-ANA-07:** All analytics query `thrive` only (zero `UCT`, zero paid BI SaaS).

---

## 16. Unresolved Decisions

| # | Question | Business Implication | Recommended Default | Blocks MVP? |
| :--- | :--- | :--- | :--- | :--- |
| **1** | Default CEO Dashboard layout? | Determines first-screen executive focus. | **Top Revenue & Pipeline Strip + Division Comparison + Funnel/Execution Cards**. | No |
| **2** | Mandatory KPIs for initial launch? | Keeps MVP scope focused. | **Won Revenue, Active & Weighted Pipeline, Lead-to-Opp %, Win Rate, Overdue Follow-ups**. | No |
| **3** | Indian FY alongside Calendar Year? | Essential for Indian tax/business reporting. | **Indian FY (Apr 1 – Mar 31) default**, with Calendar Year & Custom range toggle. | No |
| **4** | Keep Collected Cash as `N/A` until external financial source? | Prevents false cash assumptions. | **Yes — display `N/A`** (no accounting module in THRIVE). | No |
| **5** | Dashboard refresh frequency? | Balances freshness vs. DB query load. | **On-load with 5-minute cache** + manual `Refresh` button. | No |
| **6** | Which roles may export analytics? | Protects commercial data from bulk exfiltration. | **Super Admin & CEO/Management** (plus Division Leads for own division if enabled). | No |
| **7** | Historical pipeline snapshots: MVP or Phase 2? | Snapshot tables add storage/cron complexity. | **Phase 2** (MVP shows current live pipeline + stage history). | No |
| **8** | Weekly automated management summary? | Keeps CEO informed via Telegram/email. | **Phase 2** (manual dashboard check in MVP). | No |

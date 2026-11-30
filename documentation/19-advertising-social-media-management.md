# THRIVE — Advertising & Social Media Management

**Document Status:** Planning Stage 19 (Prompt 19)  
**Product:** THRIVE by KVJ Analytics  
**Module:** Advertising & Social Media Management (`thrive` schema)  
**Primary References:**  
- [03-technical-architecture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/03-technical-architecture.md)  
- [05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md)  
- [07-crm-lead-generation.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/07-crm-lead-generation.md)  
- [08-marketing-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/08-marketing-management.md)  
- [13-poster-creative-studio.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/13-poster-creative-studio.md)  
- [15-landing-page-publishing-lead-capture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/15-landing-page-publishing-lead-capture.md)  
- [18-whatsapp-integration.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/18-whatsapp-integration.md)

---

## 1. Executive Summary

This document defines THRIVE's **Advertising & Social Media Management** module. Built to operate at **₹0 additional software/API cost in MVP**, it enables KVJ Analytics to manage official social profiles, plan and approve organic content calendars, track advertising campaigns and budgets, attribute enquiries to CRM Leads (Prompt 07), and separate platform-reported metrics from verified CRM revenue—while keeping paid advertising APIs and automated social publishing disabled until future owner approval.

---

## 2. Business Objective

Systematically coordinate organic social marketing and paid advertising planning across all KVJ Analytics service lines (Data Analytics & BI, Excel Training & Automation, Corporate/Institutional/Online Training, Software Solutions, Technology Consulting, and Analytics Projects), prioritising **qualified enquiries and verifiable revenue** over vanity metrics (likes/followers alone).

---

## 3. Social Platform Registry

A central registry (`thrive.social_platform_accounts`) tracks official KVJ Analytics profiles across **Facebook, Instagram, LinkedIn, YouTube, Telegram, WhatsApp, and X (Twitter)**:
- **Fields:** Platform Name, Official Profile/Page URL, Account/Page ID *(optional)*, Account Owner, Assigned Marketing Users, Platform Category, Active/Inactive Status, Integration Status (`Manual Only` in MVP), and Notes.
- **Controls:** Multiple profiles per platform supported; linked to organisation/campaigns; governed by Prompt 05 RBAC; requires zero API connections in MVP.

---

## 4. Organic Content Planning

- **Content Calendar & Backlog:** Unified view of `Idea → Draft → Review → Approved → Scheduled → Published → Archived` posts linked to Prompt 08 Marketing Campaigns.
- **12 Content Categories:** `Educational Content`, `Training Announcements`, `Excel Tips & Tricks`, `Analytics & BI Insights`, `Case Studies`, `Project Showcases`, `Customer Testimonials`, `Corporate Training Promotions`, `Online Training Promotions`, `Product Announcements`, `Company Updates`, `Events & Webinars`.
- **Post Fields:** Target Platform(s), Caption, Hashtags, Public Landing Page URL (with UTMs), Creative Asset reference, Planned Date, Creator/Reviewer, Actual Published Date, Published Post URL, and Manual Performance Notes.
- **Truthfulness Rule:** Posts are marked `Published` only after explicit user confirmation in MVP (never claiming automatic publication without an official API confirmation).

---

## 5. Creative Asset Integration

Reuses existing THRIVE modules with **zero duplicate storage**:
- **Prompt 13 (`thrive-assets`):** Pulls approved posters/banners sized to platform presets (Instagram 1:1/9:16, LinkedIn 1:1/1.91:1, Facebook, YouTube thumbnails).
- **Prompts 14 & 15:** Attaches published public landing-page URLs with campaign UTM parameters.
- **Prompt 08 & 11:** Links posts to Marketing Campaigns and cross-promotes newsletter/email themes.

---

## 6. Social Media Publishing

- **MVP — Manual Publishing Workflow:** Marketing prepares copy, hashtags, UTM link, and creative in THRIVE → reviews/approves → copies/downloads creative and posts manually on the native platform → clicks **Confirm Published** in THRIVE and records the live Post URL and actual timestamp. *(Zero browser automation, scraping, or personal-account bots.)*
- **Future — Official API Publishing Evaluation:**

| Platform | Official API | Eligibility & Review | Quotas / Cost / Constraints |
| :--- | :--- | :--- | :--- |
| **Facebook Pages** | Meta Graph API | Page Admin + Meta App Review (`pages_manage_posts`) | Free API within Meta rate limits; strict App Review required. |
| **Instagram** | Instagram Graph API | Business/Creator account linked to FB Page + App Review | Media container limits (~25–50 API posts/24h); no personal accounts. |
| **LinkedIn** | LinkedIn Community Mgmt API | Registered Company Page + Partner/App Review (`w_organization_social`) | Strict LinkedIn Partner approval; personal profile posting restricted. |
| **YouTube** | YouTube Data API v3 | Google Cloud Project + OAuth Audit for public uploads | 10,000 units/day default quota (~1,600 units per video upload). |

---

## 7. Advertising Campaign Management

Connected directly to **Prompt 08 Marketing Campaigns** (never a disconnected system), supporting **Meta Ads, Google Ads, LinkedIn Ads, YouTube Ads, and Other**:
- **Fields:** Campaign Name, Parent Marketing Campaign ID, Ad Platform, Objective, Target Audience & Geography, Start/End Dates, Planned Budget, Approved Budget, Committed Spend, Actual Spend, Landing Page URL, UTM Parameters, Responsible User, Manual Performance Metrics, Notes.
- **Lifecycle:** `Draft → Planned → Approval Pending → Approved → Active → Paused → Completed / Cancelled`.

---

## 8. Budget Governance

Aligned with **Prompt 08**:
- **Mandatory Approval:** Any external ad expenditure **`> ₹0`** requires explicit **CEO / Management** or **Super Admin** approval before moving to `Approved` / `Active`.
- **Spend Separation:** Tracks `Planned`, `Approved`, `Committed`, and `Actual Spend` independently; flags overspending (`Actual > Approved`); logs every budget edit and approval in `thrive.audit_logs`.
- **Safety:** Unauthorised users cannot alter approved budgets; authorised users can `Pause`/`Cancel`; THRIVE never assumes an external ad account has funds or credit.

---

## 9. Future Platform API Architecture (Disabled in v1)

Prepared conceptually for **Meta Marketing API**, **Google Ads API**, and **LinkedIn Marketing API**:
- Official OAuth 2.0 only, server-side AES-256-GCM encrypted token storage, least-privilege read/reporting scopes, scheduled sync/webhooks, rate-limit backoff, connection health status, and immutable audit logs.
- **Explicitly Disabled in v1:** Requires verified ad accounts, platform App Reviews, and explicit owner approval before activation.

---

## 10. Lead Generation and Attribution

Integrated with **Prompts 07, 08, 12, 15, and 18**:
- Captures `Original Lead Source` *(immutable, Prompt 07)*, `Latest Lead Source`, `Campaign`, `Ad Platform`, `Ad Campaign ID`, `UTM Source/Medium/Campaign/Content/Term`, `Landing Page`, and `Referrer`.
- **Attribution Integrity:**
  - Separates **First-Touch Attribution**, **Latest-Touch Attribution**, and **Campaign Influence**.
  - Separates **Platform-Reported Conversions** (e.g., Meta/Google pixel claims) from **THRIVE-Recorded Enquiries** and **Verified Commercial Outcomes (`Closed Won`)**.
  - Never claims an ad generated a Lead solely because the Lead arrived during the same date range.

---

## 11. Performance Analytics and KPIs

- **Organic KPIs:** Posts Planned, Posts Published, Schedule Consistency (`Published On-Time / Planned`), Manual Reach/Impressions/Clicks *(where entered)*, Landing Page Visits, Enquiries Generated, Qualified Leads, Opportunities.
- **Paid KPIs:** Planned/Approved/Actual Spend, Impressions, Reach, Clicks, `CTR (Clicks/Impressions × 100)`, `CPC (Spend/Clicks)`, `CPM (Spend/Impressions × 1000)`, Leads Generated, `CPL (Actual Spend / Attributed Leads)`, Qualified Leads, Opportunities, Attributable Won Revenue, `ROAS (Attributable Won Revenue / Actual Spend)`.
- **Strict Reporting Rules:**
  - Separate **Platform-Reported** columns from **THRIVE CRM-Verified** columns.
  - Display unavailable metrics as **`N/A`** (never `0`).
  - Never compute CPL/ROI/ROAS when `Actual Spend = 0` or attribution data is incomplete.

---

## 12. Social Engagement Scope

- **MVP:** **Do NOT build a full social media inbox** (comments, DMs, social lead-form webhooks).
- **Privacy & Consent:** Public social comments or likes **never** imply marketing consent to add personal data into THRIVE email/WhatsApp campaigns.

---

## 13. Approval Workflow and RBAC

Following **Prompts 05 & 08** (preserving Training BD vs. Project BD data isolation):

| Capability | Super Admin | CEO / Management | Marketing | Sales / Training BD / Project BD |
| :--- | :--- | :--- | :--- | :--- |
| **Platform Registry & Ad Accounts** | Full | View | Full | View Active |
| **Organic Content (Create/Edit/Confirm Publish)** | All | View | All | View Published / Suggest |
| **Paid Ad Campaign (Create/Edit)** | All | View | All | None |
| **Approve Budget (`> ₹0`)** | Yes | Yes | No | No |
| **Pause / Cancel Ad Campaign** | Yes | Yes | Own/Active | No |
| **View Analytics & Reports** | All | All | Marketing/Attribution | Division-Scoped Attributed Leads Only |

---

## 14. Database Conceptual Requirements

All entities belong exclusively to the **`thrive` schema** in the independent Central Database (no `UCT`, no `public`, no SQL/DDL here), reusing Prompt 08 `campaigns`, Prompt 13 `creative_assets`, Prompt 15 `landing_pages`, and Prompt 07 `leads`:
- `thrive.social_platform_accounts` → official KVJ social profiles.
- `thrive.social_content_posts` → organic posts, captions, hashtags, campaign/creative/landing-page refs, lifecycle status, manual publish URL & timestamp. *(Calendar view queries `social_content_posts` + `campaigns` directly—no duplicate `marketing_content_calendar` table needed; `social_content_versions` deferred to Phase 2.)*
- `thrive.advertising_campaigns` → ad platform, parent `campaign_id`, target audience/geo, planned/approved/committed/actual spend, UTMs, approval status.
- `thrive.advertising_performance_snapshots` → dated manual (or future API) impressions/clicks/spend snapshots, strictly separate from CRM Lead counts.
- *Future-Only (Uncreated/Unused in MVP):* `thrive.advertising_accounts` and `thrive.social_platform_metrics` API sync tables.

---

## 15. Zero-Cost Feasibility

- **MVP Cost: ₹0 additional platform cost** (manual social publishing, existing `thrive-assets`, existing Landing Pages, manual ad spend/metric entry, existing Next.js + Central DB).
- **Future Costs Clearly Separated:** Official Ad APIs require active ad spend budgets; automated social publishing requires Meta/LinkedIn App Reviews; neither is activated without explicit owner approval.

---

## 16. MVP / Phase 2 / Future Roadmap

- **MVP:** Social platform registry, organic content planning & calendar, content lifecycle with manual publish confirmation, Creative Studio & Landing Page reuse, ad campaign planning & `> ₹0` budget approval governance, manual performance entry, basic organic/paid analytics (separating platform vs. CRM), UTM/Lead attribution, RBAC & audit logs.
- **Phase 2:** Richer social/ad comparison dashboards, content version history, social lead-form webhooks (where eligible), and official API publishing for verified platforms.
- **Future:** Meta Marketing API, Google Ads API, LinkedIn Marketing API automated sync, and cross-platform attribution optimisation (owner-approved).

---

## 17. Dependencies
- **Prompts 03, 05, 06, 07, 08:** Architecture, RBAC, Contacts, Leads/Attribution, Marketing Campaigns & Approvals.
- **Prompts 11, 12, 13, 14, 15, 18:** Email themes, Creative Studio assets, Landing Page public URLs, WhatsApp sharing links.

---

## 18. Risks and Mitigations
- **Unauthorised Ad Spend:** Mitigated by mandatory `> ₹0` CEO/Super Admin approval gate and spend discrepancy alerts.
- **Platform API Rejections / Policy Changes:** Mitigated by keeping MVP 100% manual-publishing-capable with zero API dependency.
- **Misleading Attribution / Metrics:** Mitigated by immutable `Original Lead Source`, `N/A` for missing data, and separating platform-reported vs. CRM-verified columns.
- **Team Overload:** Mitigated by lightweight lifecycle and reusing existing Campaign/Creative/Landing Page workflows.

---

## 19. Acceptance Criteria
1. **AC-ASM-01:** Authorised users can register and manage KVJ Analytics social profiles in `social_platform_accounts`.
2. **AC-ASM-02:** Marketing users can plan, review, approve, and schedule organic content reusing Prompt 13 creatives and Prompt 15 public URLs.
3. **AC-ASM-03:** Content transitions to `Published` in MVP only via explicit user confirmation with timestamp/URL.
4. **AC-ASM-04:** Paid advertising campaigns (`> ₹0`) cannot move to `Approved`/`Active` without CEO/Super Admin approval; all budget edits are audited.
5. **AC-ASM-05:** Ad campaigns link to Prompt 08 Marketing Campaigns and preserve immutable `Original Lead Source` on Prompt 07 Leads.
6. **AC-ASM-06:** Analytics clearly separate platform-reported metrics from THRIVE CRM-verified outcomes and show `N/A` (not `0`) when spend/data is missing.
7. **AC-ASM-07:** All data resides in `thrive` under Prompt 05 RBAC with ₹0 mandatory external SaaS/ad spend in MVP.

---

## 20. Unresolved Decisions
1. **Organic Content Approval Rule:** Recommended default: **Marketing Team can self-approve routine organic posts**, requiring CEO/Super Admin review only when flagged `Sensitive / Executive`. *(Commercial implication: keeps daily social posting fast for a small team.)*
2. **Ad Budget Approval Threshold:** Recommended default: **Any budget `> ₹0` requires CEO/Super Admin approval** (aligned with Prompt 08). *(Commercial implication: zero risk of unapproved ad spend.)*
3. **Manual Metric Entry Cadence:** Confirm whether weekly manual entry of Meta/Google/LinkedIn spend & impressions suffices for MVP before pursuing future API integrations.

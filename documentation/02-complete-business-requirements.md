# THRIVE — Complete Business Requirements & Scope Definition

**Document Status:** Planning Stage 02 (Prompt 02)  
**Product:** THRIVE  
**Brand:** THRIVE by KVJ Analytics  
**Tagline:** *Manage Growth. Build Success.*  
**Product Category:** Marketing, CRM, Sales & Business Development Platform  
**Primary Reference:** [01-product-vision.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/01-product-vision.md)

---

## 1. Executive Summary

**THRIVE** is KVJ Analytics' centralised **Marketing, CRM, Sales, and Business Development** platform. Building on the approved Product Vision ([01-product-vision.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/01-product-vision.md)), this document defines the complete business requirements, user roles, module-level functional specifications, end-to-end workflows, conceptual data model, business rules, commercial metrics, non-functional requirements, zero-additional-cost constraints, phase prioritisation (MVP vs. Phase 2 vs. Future vs. Excluded), and testable acceptance criteria.

THRIVE is designed around KVJ Analytics' real commercial workflows across **Training Business Development**, **Project & Consulting Business Development**, and **Marketing & Sales**. It operates strictly on the **zero-additional-cost principle** for v1 by reusing existing Supabase (`thrive` schema, isolated from `UCT`) and hosting resources, existing Gmail/Outlook accounts, the free Telegram Bot API / Mini Apps, WhatsApp click-to-chat links, and in-app HTML/CSS tools. All paid services or paid APIs remain disabled by default until explicitly approved by the Admin.

---

## 2. Product and Business Scope

### 2.1 In-Scope Commercial Capabilities
- **Lead & Demand Generation:** Campaign planning, lead source tracking, landing pages, enquiry forms, and prospect discovery.
- **CRM & Relationship Management:** Organisations (corporate, college, institutional), departments, contacts, ownership, duplicate detection, import/export, and interaction history.
- **Division-Specific Business Development:** Dedicated commercial pipelines, requirements capture, proposals/quotations, and expected revenue for **Training BD** and **Project & Consulting BD**.
- **Sales Pipeline & Revenue Tracking:** Lead qualification, opportunity stages, negotiation, deal closure, lost-reason analysis, and expected/won revenue reporting.
- **Communication & Outreach:** User-owned Gmail/Outlook integration, HTML email templates, newsletters/campaigns (within provider limits), Telegram Bot API / Mini App workflows, and WhatsApp click-to-chat links.
- **Creative & Landing Page Studio:** In-app HTML/CSS promotional creative editor using KVJ Analytics brand assets and user-uploaded images; sandboxed HTML/CSS/JS landing page builder with form-to-CRM mapping.
- **Follow-ups & BD Activity Management:** Calls, meetings, emails, notes, reminders, and overdue follow-up tracking tied to leads and opportunities.
- **Revenue & Business Analytics:** Lead, conversion, campaign, pipeline, user-wise, division-wise, and period-wise reporting.

### 2.2 Explicitly Excluded Scope
THRIVE **shall not** include:
- Student attendance or trainer attendance tracking.
- Learning Management System (LMS) features, course delivery, or training batch/timetable scheduling.
- Employee attendance or payroll management.
- Detailed project execution, sprint/task delivery boards, resource allocation, or timesheets (handled by separate operational/task management tools).
- Paid AI image generation, paid advertising APIs, or paid SMS/WhatsApp Business APIs in v1 (deferred/disabled).

---

## 3. Business Structure and Divisions

| Division / Function | Primary Commercial Focus | Explicitly Excluded |
| :--- | :--- | :--- |
| **A. Marketing & Lead Generation** | Strategy, online/offline campaigns, source tracking, prospect discovery, campaign-wise lead tracking, marketing KPIs. | Paid ad spend automation (v1), paid AI creative generation. |
| **B. CRM & Contact Management** | Organisations, colleges/institutions, corporates, departments, contacts, ownership, duplicate detection, import/export. | HR/employee directory, student rosters. |
| **C. Training Business Development** | College, institutional, corporate, online, and professional training opportunities; requirements; proposals/quotations; expected revenue; conversion. | Training delivery, batch scheduling, LMS, student/trainer attendance, timetables. |
| **D. Project & Consulting BD** | Data Analytics, BI, Excel automation, business process automation, software development, tech consulting, new business projects; proposals; expected revenue. | Project execution, resource allocation, timesheets, delivery task boards. |
| **E. Sales Management** | Unified & division-aware pipeline, enquiry/lead qualification, proposals, negotiation, deal closure, lost reasons, expected vs. actual revenue. | Invoicing/accounting ledger, payroll. |
| **F. Communication Management** | User-wise Gmail/Outlook, permissioned inbox/sent visibility, CRM email logging, HTML templates, newsletters, Telegram Bot/Mini App, WhatsApp links. | Unlimited bulk email sending, paid WhatsApp Business API. |
| **G. Creative & Promotional Content** | In-app HTML/CSS poster/banner editor, reusable templates, official KVJ logo & brand assets, user-uploaded images, export/reuse. | Paid AI image generation. |
| **H. Landing Page Management** | Create/paste/edit HTML/CSS/JS, desktop/mobile preview, drafts, publish/unpublish, versioning, enquiry forms, CRM field mapping, duplicate check, analytics. | Unsandboxed execution with direct DB/app access. |
| **I. Advertising & Social Media** | Channel tracking, social campaign planning, ad campaign records, budget logging, attribution, future API readiness (Meta, Google, LinkedIn). | Active paid ad APIs or automated ad spend in v1. |
| **J. Follow-ups & Activity Management** | Follow-up scheduling, call/meeting/email logs, notes, reminders, overdue tracking tied to leads/opportunities. | Replacing the company's separate Task Management app. |
| **K. Revenue & Business Analytics** | Lead, conversion, campaign, pipeline, Training BD, Project BD, expected/won/lost, user-wise, division-wise, monthly/yearly reports. | Financial accounting / tax filing. |

---

## 4. Stakeholders and User Roles

THRIVE supports multiple concurrent users from day one. The initial **Super Admin** email address will be supplied by the owner during deployment configuration and **must not** be hardcoded or invented.

### 4.1 Role Definitions
1. **Super Admin:** System configuration, user/role provisioning, integration governance, paid-feature gating, audit review, and data import/export governance.
2. **CEO / Management:** Read-only executive oversight across all divisions, pipelines, revenue reports, team performance, and audit summaries.
3. **Marketing Team:** Campaigns, promotional creatives, landing pages, email marketing/newsletters, lead capture, and marketing analytics.
4. **Sales Team:** Lead qualification, sales pipeline, enquiries, proposals, negotiation, deal closure, follow-ups, and sales email outreach.
5. **Training Business Development Team:** Training leads/opportunities (college, institutional, corporate, online), training proposals, follow-ups, and training BD reports.
6. **Project Business Development Team:** Project/consulting leads/opportunities (analytics, BI, automation, software, consulting), project proposals, follow-ups, and project BD reports.

### 4.2 Role-Based Access Control (RBAC) Matrix

Legend: `V` = View, `C` = Create, `E` = Edit, `D` = Delete, `A` = Assign, `R` = Reports, `Adm` = Administer.  
Scope qualifiers: `(All)` = all records; `(Own/Team)` = owned or team-assigned records; `(Div)` = own division records; `(Pub)` = published/shared assets; `(None)` = no access.

| Module | Super Admin | CEO / Management | Marketing Team | Sales Team | Training BD Team | Project BD Team |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Marketing & Campaigns** | V, C, E, D, A, R, Adm | V, R (All) | V, C, E, D, A, R (All) | V (Active), R | V (Active) | V (Active) |
| **CRM (Orgs & Contacts)** | V, C, E, D, A, R, Adm | V, R (All) | V, C, E (All) | V, C, E, A (Own/Team) | V, C, E (Own/Div) | V, C, E (Own/Div) |
| **Leads & Enquiries** | V, C, E, D, A, R, Adm | V, R (All) | V, C, E, A (All/Mktg) | V, C, E, A (Own/Team) | V, C, E (Own/Div) | V, C, E (Own/Div) |
| **Training BD** | V, C, E, D, A, R, Adm | V, R (All) | V (Summary) | V, C, E (If assigned) | V, C, E, A, R (Div) | None |
| **Project & Consulting BD** | V, C, E, D, A, R, Adm | V, R (All) | V (Summary) | V, C, E (If assigned) | None | V, C, E, A, R (Div) |
| **Sales Pipeline & Deals** | V, C, E, D, A, R, Adm | V, R (All) | V (Attributed) | V, C, E, A, R (Own/Team) | V, C, E, R (Div) | V, C, E, R (Div) |
| **Email & Communication** | Adm (Config only; **no** private mailbox read) | V (Logged CRM emails only) | V, C (Own + Campaigns) | V, C (Own + CRM logs) | V, C (Own + CRM logs) | V, C (Own + CRM logs) |
| **Creative Studio** | V, C, E, D, Adm | V (Pub) | V, C, E, D (All) | V (Pub/Use) | V (Pub/Use) | V (Pub/Use) |
| **Landing Pages** | V, C, E, D, Adm | V, R (All) | V, C, E, D, R (All) | V (Pub), R (Leads) | V (Pub), R (Leads) | V (Pub), R (Leads) |
| **Advertising & Social** | V, C, E, D, Adm | V, R (All) | V, C, E, D, R (All) | V (Summary) | V (Summary) | V (Summary) |
| **Follow-ups & Activities** | V, C, E, D, A, R, Adm | V, R (All) | V, C, E (Own/Team) | V, C, E, A (Own/Team) | V, C, E, A (Own/Div) | V, C, E, A (Own/Div) |
| **Revenue & Analytics** | V, R, Adm | V, R (All) | V, R (Mktg/Conv) | V, R (Sales/Own) | V, R (Training BD) | V, R (Project BD) |
| **User, Role & System Admin** | V, C, E, D, Adm | V (Audit/Summary) | None | None | None | None |

### 4.3 Mailbox Privacy & Administrative Separation Rule
- **BR-001 (Admin vs. Private Mailbox Separation):** Super Admin rights to manage users, roles, and OAuth/integration settings **must be strictly separated** from permission to read another user's private Gmail or Outlook mailbox content.
- **BR-002 (Auditable CRM Email Logging):** Only emails explicitly sent through THRIVE, logged to a CRM record, or matched by user-authorised CRM sync rules are visible in CRM communication history, and every access or sync action is recorded in the audit log.

---

## 5. Module-wise Functional Requirements

### Module A: Marketing & Lead Generation
- **Objective:** Plan, execute, and measure online/offline marketing campaigns and capture attributed leads.
- **Business Use Case:** Marketing launches a Data Analytics webinar or Corporate Training campaign, tracks leads by source/channel, and measures campaign conversion.
- **User Roles:** Marketing Team (primary), Super Admin, CEO/Management (view/reports), Sales/BD (view active campaigns).
- **Functional Requirements:**
  - **FR-A01:** Create, edit, archive, and track marketing campaigns with name, type (online/offline), division target, channel, start/end dates, and status.
  - **FR-A02:** Maintain a configurable taxonomy of Lead Sources (e.g., Landing Page, Cold Email, LinkedIn, Referral, Event, Telegram, WhatsApp, Direct Enquiry).
  - **FR-A03:** Record prospect discovery lists (unqualified prospects) and promote qualified prospects to Leads.
  - **FR-A04:** Automatically or manually associate every generated Lead with a Campaign and Lead Source.
  - **FR-A05:** Display campaign-wise lead counts, qualification rates, and opportunity conversions.
- **Inputs:** Campaign metadata, target division, channel, lead source, prospect details.
- **Outputs:** Active campaign directory, attributed leads, campaign performance metrics.
- **Workflow:** Plan Campaign → Activate → Capture/Import Prospects → Attribute Leads → Measure Conversion → Complete/Archive.
- **Business & Validation Rules:** Campaign name, division target, and start date are mandatory; end date must be >= start date; every lead must have a Lead Source.
- **Statuses:** `Draft` → `Planned` → `Active` → `Paused` → `Completed` → `Archived`.
- **Notifications:** Notify Marketing owner when campaign end date approaches or lead target milestones are reached.
- **Reports & KPIs:** Leads by Campaign, Leads by Source, Qualification Rate by Channel.
- **Dependencies:** CRM & Contacts, Landing Pages, Email Campaigns, Analytics.
- **Access Restrictions:** Only Marketing Team and Super Admin can create/edit/delete campaigns.

### Module B: CRM & Contact Management
- **Objective:** Serve as the single source of truth for organisations, institutions, departments, and contact persons.
- **Business Use Case:** A BD executive logs a college placement cell or a corporate IT department, assigns ownership, and views all past interactions without duplicates.
- **User Roles:** All commercial teams (Sales, Training BD, Project BD, Marketing), Super Admin, CEO (read).
- **Functional Requirements:**
  - **FR-B01:** Manage Organisation records categorised by type (`Corporate`, `College`, `Institution`, `Government`, `Individual/Other`), industry, website, location, and owner.
  - **FR-B02:** Manage Department sub-records under an Organisation (e.g., Training & Placement, HR, Finance, IT).
  - **FR-B03:** Manage Contact Person records linked to an Organisation (and optionally Department) with name, designation, email(s), phone(s), LinkedIn/Telegram handle, and communication preferences.
  - **FR-B04:** Detect potential duplicates on create/import using email, phone number, and normalised organisation name.
  - **FR-B05:** Support CSV import (with column mapping and duplicate preview) and permission-controlled CSV export.
  - **FR-B06:** Display unified relationship timeline (leads, opportunities, emails, calls, meetings, notes) on Organisation and Contact views.
- **Inputs:** Organisation details, department name, contact details, CSV import files.
- **Outputs:** Deduplicated Organisation/Contact directory, relationship timeline, exported CSVs.
- **Workflow:** Search/Check Duplicate → Create/Import Organisation & Contact → Assign Owner → Log/View Interactions.
- **Business & Validation Rules:** Contact email or phone must be valid format; at least one contact method (email or phone) required; duplicate warning/block enforced on exact email match.
- **Statuses:** `Active`, `Inactive`, `Archived`, `Merged` (for resolved duplicates).
- **Notifications:** Notify new owner when an Organisation or Contact is reassigned.
- **Reports & KPIs:** Total Organisations by Type, Active Contacts, Duplicate Merge Count, Unassigned Records.
- **Dependencies:** All BD, Sales, Communication, and Landing Page modules.
- **Access Restrictions:** Deletion and bulk export restricted to Super Admin (or explicitly permitted roles).

### Module C: Training Business Development
- **Objective:** Manage the commercial pipeline for all KVJ Analytics training services without overlapping training delivery.
- **Business Use Case:** A Training BD executive captures a corporate Excel automation training enquiry, logs client syllabus/audience requirements, sends a quotation, and tracks expected revenue to closure.
- **User Roles:** Training BD Team (primary), Sales Team (if assigned), CEO/Management (view/reports), Super Admin.
- **Functional Requirements:**
  - **FR-C01:** Create and manage Training Opportunities categorised by sub-type: `College Training`, `Institutional Training`, `Corporate Training`, `Online Training`, `Professional Training Programme`.
  - **FR-C02:** Capture structured client requirements (topic/domain, target audience, estimated participant count, preferred mode, tentative timeline—strictly for commercial scoping, not batch scheduling).
  - **FR-C03:** Track Training Proposals and Quotations (reference number, version, quoted amount, validity date, status).
  - **FR-C04:** Record expected training revenue, probability, and expected close date.
  - **FR-C05:** Track division-specific pipeline stages and follow-ups through Won or Lost closure.
- **Inputs:** Organisation/Contact, training sub-type, client requirements, proposal/quote details, expected revenue.
- **Outputs:** Training BD pipeline, proposal status, expected & won training revenue.
- **Workflow:** Training Lead/Enquiry → Requirement Discovery → Proposal/Quotation Sent → Negotiation → Won / Lost.
- **Business & Validation Rules:** Expected revenue >= 0; Lost status requires a Lost Reason; Won status requires final Won Value.
- **Statuses:** `Enquiry` → `Requirement Captured` → `Proposal Sent` → `Negotiation` → `Won` / `Lost` / `On Hold`.
- **Notifications:** Follow-up reminders on pending proposals; alert on proposal validity expiry.
- **Reports & KPIs:** Training Pipeline Value, Expected vs. Won Training Revenue, Win Rate by Training Sub-Type.
- **Dependencies:** CRM & Contacts, Follow-ups, Sales Pipeline, Revenue Analytics.
- **Access Restrictions:** Project BD Team has no access to Training BD records unless explicitly granted.

### Module D: Project & Consulting Business Development
- **Objective:** Acquire and convert Data Analytics, BI, Automation, Software, and Technology Consulting opportunities.
- **Business Use Case:** A Project BD executive qualifies a manufacturing client's Business Intelligence & Excel automation requirement, tracks proposal revisions, and closes the commercial deal.
- **User Roles:** Project BD Team (primary), Sales Team (if assigned), CEO/Management (view/reports), Super Admin.
- **Functional Requirements:**
  - **FR-D01:** Create and manage Project Opportunities categorised by service line: `Data Analytics`, `Business Intelligence`, `Excel Automation`, `Business Process Automation`, `Software Development`, `Technology Consulting`, `Other Business Project`.
  - **FR-D02:** Capture commercial client requirements (problem statement, scope summary, expected deliverables, target budget range, timeline).
  - **FR-D03:** Track Project Proposals and Quotations (versioned scope summary, quoted value, submission date, status).
  - **FR-D04:** Record expected project revenue, win probability, and expected close date.
  - **FR-D05:** Track pipeline progression, follow-ups, and Won/Lost outcomes.
- **Inputs:** Organisation/Contact, project service line, scope requirements, proposal/quote, expected value.
- **Outputs:** Project BD pipeline, proposal log, expected & won project revenue.
- **Workflow:** Project Enquiry → Discovery & Scope Capture → Proposal/Quotation → Technical/Commercial Negotiation → Won / Lost.
- **Business & Validation Rules:** Service line and Organisation/Contact mandatory; Won requires final value; Lost requires Lost Reason.
- **Statuses:** `Enquiry` → `Discovery` → `Proposal Sent` → `Negotiation` → `Won` / `Lost` / `On Hold`.
- **Notifications:** Proposal follow-up reminders; management alert for high-value opportunities (configurable threshold).
- **Reports & KPIs:** Project Pipeline Value, Revenue by Service Line, Proposal-to-Win Conversion Rate.
- **Dependencies:** CRM & Contacts, Follow-ups, Sales Pipeline, Revenue Analytics.
- **Access Restrictions:** Training BD Team has no access to Project BD records unless explicitly granted.

### Module E: Sales Management
- **Objective:** Provide unified pipeline management, lead qualification, enquiry handling, deal closure, and revenue tracking across divisions.
- **Business Use Case:** Sales executives qualify incoming enquiries, convert leads into opportunities, manage negotiations, and log won/lost outcomes.
- **User Roles:** Sales Team, Training BD, Project BD, CEO/Management (view/reports), Super Admin.
- **Functional Requirements:**
  - **FR-E01:** Manage Enquiries and Leads with source, division interest, owner, qualification score/status, and conversion action.
  - **FR-E02:** Convert a qualified Lead into an Opportunity (linking Organisation, Contact, Campaign, and Division) while preserving full history.
  - **FR-E03:** Provide Kanban/list Pipeline views filterable by division, owner, stage, and expected close date.
  - **FR-E04:** Track Proposals/Quotations, Negotiation notes, Expected Revenue, and Actual Won Revenue.
  - **FR-E05:** Enforce structured Lost Opportunity Reasons (e.g., Price, Budget Cut, Competitor, Timeline, No Response, Scope Mismatch).
- **Inputs:** Lead/Enquiry data, stage updates, proposal values, win/loss outcomes.
- **Outputs:** Qualified leads, active sales pipeline, closed-won revenue records, lost analysis.
- **Workflow:** New Lead/Enquiry → Qualify → Convert to Opportunity → Advance Stages → Close Won / Close Lost.
- **Business & Validation Rules:** Cannot convert an unqualified or archived lead without status update; Closed Won/Lost are terminal stages (reopen requires Admin or documented reason).
- **Statuses:** Lead: `New` → `Contacted` → `Qualified` → `Converted` / `Disqualified`. Opportunity: `Qualification` → `Proposal` → `Negotiation` → `Closed Won` / `Closed Lost`.
- **Notifications:** New lead assignment alert; stale deal alert (configurable inactivity days).
- **Reports & KPIs:** Funnel Conversion Rate, Pipeline Velocity, Win/Loss Ratio, Lost Reason Breakdown.
- **Dependencies:** Marketing, CRM, Training BD, Project BD, Follow-ups, Revenue Analytics.
- **Access Restrictions:** Sales/BD users edit only owned/team records unless elevated permissions are granted.

### Module F: Communication Management
- **Objective:** Centralise email communication, email marketing, Telegram, and WhatsApp outreach within zero-cost provider boundaries.
- **Business Use Case:** A user connects their own Gmail/Outlook account to send a proposal email from THRIVE, logs it to the CRM timeline, or sends a newsletter to a segmented list within daily limits.
- **User Roles:** All authenticated users (own email), Marketing Team (campaigns/templates), Super Admin (integration config only).
- **Functional Requirements:**
  - **FR-F01:** Allow each user to connect their own Gmail or Outlook account via official OAuth/API mechanisms.
  - **FR-F02:** Send one-to-one emails from THRIVE and log sent/received CRM-linked emails on Contact/Lead/Opportunity timelines.
  - **FR-F03:** Enforce permissioned inbox/sent visibility so users see only their own mailbox and authorised CRM-logged correspondence.
  - **FR-F04:** Create, edit, and reuse HTML email templates and newsletters with merge fields (e.g., Contact Name, Organisation).
  - **FR-F05:** Execute email campaigns with recipient segmentation, unsubscribe/opt-out handling, and configurable daily throttling to respect Gmail/Outlook limits.
  - **FR-F06:** Integrate the free official **Telegram Bot API** (e.g., lead/follow-up notifications, quick status commands) and **Telegram Mini App** entry points where feasible.
  - **FR-F07:** Generate **WhatsApp click-to-chat (`wa.me`) and sharing links** pre-filled with contact number and message template (no paid WhatsApp Business API).
- **Inputs:** OAuth tokens (user-scoped), email subject/body, recipient list, HTML template, Telegram chat/bot config, phone number.
- **Outputs:** Sent emails, CRM communication logs, campaign send logs, Telegram notifications, WhatsApp launch links.
- **Workflow:** Connect Account → Select Contact/Segment & Template → Preview → Send (throttled) → Log to CRM Timeline.
- **Business & Validation Rules:** Daily send cap configurable per account to prevent provider suspension; opt-out contacts excluded from marketing campaigns; Super Admin cannot read private user mailboxes.
- **Statuses:** Email/Campaign: `Draft` → `Scheduled` → `Sending` → `Sent` / `Paused` / `Failed (Limit/Error)`.
- **Notifications:** Alert user on email send failure or daily quota threshold reached.
- **Reports & KPIs:** Emails Sent by User, Campaign Delivery/Bounce/Opt-out Counts (where trackable), Telegram Notification Count.
- **Dependencies:** CRM & Contacts, Marketing Campaigns, Creative Studio.
- **Access Restrictions:** Private mailbox access restricted strictly to the owning user.

### Module G: Creative & Promotional Content
- **Objective:** Enable in-house creation of branded posters, banners, and promotional graphics at zero additional cost.
- **Business Use Case:** Marketing designs a training workshop banner using KVJ Analytics' official logo, an HTML/CSS template, and uploaded photos, then exports it for email or social sharing.
- **User Roles:** Marketing Team (create/edit/delete), Sales/BD (view/use published), Super Admin, CEO (view).
- **Functional Requirements:**
  - **FR-G01:** Provide an in-app HTML/CSS-based creative editor for posters, email headers, and promotional banners.
  - **FR-G02:** Provide reusable creative templates aligned with KVJ Analytics branding and the official supplied logo.
  - **FR-G03:** Allow editing of text, colours, layout blocks, and styling within templates.
  - **FR-G04:** Support uploading and managing user-provided images within asset library storage limits.
  - **FR-G05:** Export creatives (e.g., HTML snippet, printable/downloadable format) for reuse in email campaigns, landing pages, and manual social sharing.
- **Inputs:** Template selection, text/copy, CSS styling, user-uploaded images, official KVJ logo.
- **Outputs:** Saved creative assets, reusable HTML/CSS snippets, downloadable promotional visuals.
- **Workflow:** Choose Template → Edit Copy & Insert Uploaded Images → Preview → Save to Asset Library → Export/Attach to Campaign.
- **Business & Validation Rules:** Official KVJ Analytics logo must be used as the brand asset; paid AI image generation is disabled; uploaded image file size/type validated.
- **Statuses:** `Draft` → `Approved/Published` → `Archived`.
- **Notifications:** None mandatory (optional review notification).
- **Reports & KPIs:** Creative Asset Count, Reuse Count across Campaigns.
- **Dependencies:** Email Marketing, Landing Pages, Advertising & Social Media.
- **Access Restrictions:** Only Marketing Team and Super Admin can publish or delete shared brand templates.

### Module H: Landing Page Management
- **Objective:** Build, preview, and publish campaign landing pages with embedded enquiry forms that securely feed leads into THRIVE.
- **Business Use Case:** Marketing pastes or edits a custom HTML/CSS/JS landing page for a Corporate BI programme, previews it on desktop/mobile, publishes it, and maps form fields so every submission creates a deduplicated CRM lead.
- **User Roles:** Marketing Team (full), Super Admin, Sales/BD (view published & leads), CEO (view/reports).
- **Functional Requirements:**
  - **FR-H01:** Create landing pages via editor or by pasting complete HTML/CSS/JavaScript code.
  - **FR-H02:** Edit existing HTML content and maintain version history with rollback capability.
  - **FR-H03:** Provide interactive Desktop and Mobile responsive previews before publishing.
  - **FR-H04:** Support Draft, Publish, and Unpublish lifecycle states.
  - **FR-H05:** Create/configure enquiry forms and map form fields to THRIVE CRM fields (Name, Email, Phone, Organisation, Division Interest, Message, UTM/Campaign).
  - **FR-H06:** Automatically create Leads (and link/create Contacts/Organisations) from form submissions with duplicate detection.
  - **FR-H07:** Track landing page performance (views, submissions, conversion rate).
  - **FR-H08 (Security Isolation):** All published user-created HTML/CSS/JS must be **strictly isolated** (e.g., sandboxed/origin-isolated) so custom scripts cannot access THRIVE's core application session, admin APIs, or database directly.
- **Inputs:** HTML/CSS/JS code, page slug/title, form field mappings, visitor form submissions.
- **Outputs:** Sandboxed published landing page, version history, deduplicated CRM Leads, page metrics.
- **Workflow:** Create/Paste HTML → Map Form Fields → Desktop/Mobile Preview → Save Draft → Publish → Visitor Submits Form → Validate & Deduplicate → Create Lead.
- **Business & Validation Rules:** Slug must be unique; form submission requires anti-spam/rate-limit protection and server-side validation; mapped email/phone must pass format checks.
- **Statuses:** `Draft` → `Published` → `Unpublished` → `Archived`.
- **Notifications:** Instant notification (in-app / Telegram Bot / email) to assigned owner or Marketing on new form submission.
- **Reports & KPIs:** Page Views, Form Submissions, Submission-to-Lead Conversion Rate, Duplicate Submission Rate.
- **Dependencies:** CRM & Contacts, Marketing Campaigns, Leads, Communication (notifications).
- **Access Restrictions:** Only Marketing Team and Super Admin can publish/unpublish or edit HTML/JS.

### Module I: Advertising & Social Media Management
- **Objective:** Plan and track social media and advertising campaigns, budgets, and lead attribution manually in v1, while remaining ready for future API integrations.
- **Business Use Case:** Marketing records a LinkedIn or Google outreach campaign, logs manual spend/budget, tracks attributed leads via UTM/source codes, and evaluates channel performance without activating paid ad APIs.
- **User Roles:** Marketing Team (full), CEO/Management (view/reports), Super Admin, Sales/BD (summary view).
- **Functional Requirements:**
  - **FR-I01:** Track marketing channels (LinkedIn, YouTube, Instagram, Facebook, Google, Offline/Events, Referral).
  - **FR-I02:** Plan social media posts/campaigns with target division, schedule date, creative reference, and tracking URL/UTM parameters.
  - **FR-I03:** Record advertising campaign metadata and manual budget/spend figures (for tracking only; no payment processing).
  - **FR-I04:** Attribute incoming leads and opportunities to campaigns/channels.
  - **FR-I05:** Maintain architectural placeholders for future Meta, Google, and LinkedIn API integrations, kept **disabled** in v1.
- **Inputs:** Channel, campaign plan, creative link, manual budget/spend, UTM parameters.
- **Outputs:** Campaign calendar/log, attributed lead counts, manual ROI/cost-per-lead where complete data exists.
- **Workflow:** Plan Channel Campaign → Attach Creative & UTM → Publish Manually → Track Attributed Leads → Review Performance.
- **Business & Validation Rules:** Paid ad APIs must remain disabled in v1; ROI/CPL calculations must flag incomplete cost data rather than fabricating metrics.
- **Statuses:** `Planned` → `Active` → `Completed` → `Archived`.
- **Notifications:** Reminder for scheduled manual social posting dates.
- **Reports & KPIs:** Leads by Channel, Campaign Attribution Summary, Cost-per-Lead (only when reliable cost data is entered).
- **Dependencies:** Marketing Campaigns, Creative Studio, Landing Pages, Revenue Analytics.
- **Access Restrictions:** Only Marketing Team and Super Admin can create/edit ad & social records.

### Module J: Follow-ups & Activity Management
- **Objective:** Ensure no lead or opportunity is dropped by managing business development activities, reminders, and overdue follow-ups.
- **Business Use Case:** After a discovery call, a BD executive logs call notes and schedules a follow-up reminder for 3 days later; overdue items surface on their dashboard and optional Telegram alert.
- **User Roles:** Sales, Training BD, Project BD, Marketing, Super Admin, CEO (view).
- **Functional Requirements:**
  - **FR-J01:** Schedule, assign, reschedule, and complete Follow-ups linked to a Lead, Contact, Organisation, or Opportunity.
  - **FR-J02:** Log Call records, Meeting records, Email activities, and internal Notes.
  - **FR-J03:** Trigger due and overdue follow-up reminders (in-app and optionally via free Telegram Bot).
  - **FR-J04:** Highlight overdue follow-ups per user and per team/division.
- **Inputs:** Activity type (`Call`, `Meeting`, `Email`, `Note`, `Follow-up`), subject, summary, due date/time, assigned user, linked CRM entity.
- **Outputs:** Chronological activity timeline, daily follow-up queue, overdue alerts.
- **Workflow:** Log Activity → Schedule Next Follow-up → Receive Reminder → Complete Follow-up (with outcome note) → Repeat or Close Opportunity.
- **Business & Validation Rules:** Every follow-up must have a due date, assigned user, and linked Lead/Opportunity/Contact; completing a follow-up requires an outcome/status; **must not** replace KVJ Analytics' separate internal Task Management app.
- **Statuses:** `Scheduled` → `Completed` / `Overdue` / `Cancelled` / `Rescheduled`.
- **Notifications:** Due-today digest and overdue follow-up alert.
- **Reports & KPIs:** Activities Completed by User, Overdue Follow-up Count, Average Response Time.
- **Dependencies:** CRM, Leads, Training BD, Project BD, Sales Pipeline, Telegram Bot.
- **Access Restrictions:** Users manage their own/team activities; Super Admin/CEO can view all.

### Module K: Revenue & Business Analytics
- **Objective:** Provide actionable visibility into lead generation, pipeline health, division performance, and revenue.
- **Business Use Case:** The CEO reviews monthly won vs. expected revenue across Training BD and Project BD, alongside user-wise conversion rates and campaign effectiveness.
- **User Roles:** CEO/Management (all), Super Admin (all), Marketing/Sales/Training BD/Project BD (scoped to their domain).
- **Functional Requirements:**
  - **FR-K01:** Generate Lead Generation and Lead Conversion reports (by source, campaign, division, user, period).
  - **FR-K02:** Generate Sales Pipeline, Training BD, and Project BD performance reports.
  - **FR-K03:** Track Expected Revenue, Quoted Value, Won Revenue, and Lost Opportunity Value.
  - **FR-K04:** Provide User-wise, Division-wise, Monthly, and Yearly business reports.
  - **FR-K05:** Support configurable reporting currency (INR proposed default) and clearly mark metrics when underlying cost/attribution data is incomplete.
- **Inputs:** Aggregated Leads, Opportunities, Proposals, Activities, Campaigns, and Revenue records.
- **Outputs:** Executive & operational dashboards, filterable tables/charts, exportable summary reports.
- **Workflow:** Select Report/Dashboard → Filter by Date Range / Division / User → Inspect KPIs → Export (if permitted).
- **Business & Validation Rules:** Won revenue counts only `Closed Won` opportunities; Expected revenue uses weighted or unweighted pipeline value (clearly labelled); incomplete cost data disables or flags ROI/LAC.
- **Statuses:** N/A (read-only analytical views).
- **Notifications:** Optional scheduled summary digest (e.g., weekly via Telegram/email) if configured.
- **Reports & KPIs:** Total Leads, Conversion %, Pipeline Value, Expected vs. Won Revenue, Lost Value, User & Division Leaderboards.
- **Dependencies:** All commercial modules (A–J).
- **Access Restrictions:** Users see only reports permitted by their role (e.g., Training BD cannot see Project BD financial details).

---

## 6. End-to-End Business Workflows

| # | Workflow | Trigger | Step-by-Step Flow & Decision Points | Roles | Status Transitions | Expected Outcome |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Prospect Discovery to Lead Creation** | New prospect identified | Identify org/contact → Check duplicates → *Decision: Duplicate exists?* (Yes: link/update; No: create Org & Contact) → Assign Lead Source & Owner → Create Lead. | Marketing, Sales, BD | Prospect → Lead (`New`) | Deduplicated Lead assigned to owner. |
| **2** | **Lead Qualification to Opportunity** | Lead outreach/response | Contact Lead → Assess fit, need, division (`Training` / `Project`) → *Decision: Qualified?* (No: `Disqualified` + reason; Yes: `Qualified`) → Convert to Opportunity (Training or Project) → Copy history. | Sales, Training BD, Project BD | Lead: `New` → `Qualified` → `Converted`; Opp: `Enquiry` | Opportunity created in correct division pipeline. |
| **3** | **Marketing Campaign to Lead Conversion** | Campaign launched | Create Campaign (`Active`) → Attach Creative/Landing Page/UTM → Capture Leads → Attribute to Campaign → Qualify & Convert → Measure Campaign Conversion. | Marketing, Sales/BD | Campaign: `Draft` → `Active` → `Completed`; Lead: `New` → `Converted` | Campaign ROI/conversion tracked accurately. |
| **4** | **Training Opportunity to Proposal & Closure** | Training enquiry/lead | Capture Training sub-type & client requirements → Prepare & send Training Proposal/Quote → Schedule follow-ups → Negotiate → *Decision: Won?* (Yes: `Closed Won` + final value; No: `Closed Lost` + reason). | Training BD | `Enquiry` → `Requirement Captured` → `Proposal Sent` → `Negotiation` → `Won`/`Lost` | Won training revenue recorded; no LMS/delivery overlap. |
| **5** | **Project Enquiry to Proposal & Closure** | Project/consulting enquiry | Capture service line & scope requirements → Prepare & send Project Proposal/Quote → Follow up & negotiate → *Decision: Won?* (Yes: `Closed Won` + value; No: `Closed Lost` + reason). | Project BD | `Enquiry` → `Discovery` → `Proposal Sent` → `Negotiation` → `Won`/`Lost` | Won project revenue recorded; handoff outside THRIVE. |
| **6** | **Email Communication to CRM History** | User sends/logs email | User connects Gmail/Outlook → Composes email from THRIVE (or logs thread) → System sends via user account → Logs email metadata/content to Contact & Opportunity timeline. | Sales, BD, Marketing | Email: `Draft` → `Sent` | Complete audit-compliant communication history. |
| **7** | **Landing Page Submission to CRM Lead** | Visitor submits form | Visitor submits sandboxed landing page form → Server validates & checks anti-spam → Maps fields to CRM → Checks email/phone duplicate → *Decision: Exists?* (Update/note vs. Create Contact & Lead) → Notify owner. | Visitor (system automated), Marketing, Owner | Page: `Published`; Lead: `New` | Secure, deduplicated Lead created automatically. |
| **8** | **Follow-up to Opportunity Conversion** | Scheduled follow-up due | System surfaces reminder (in-app / Telegram) → User executes call/meeting → Logs outcome note → *Decision: Ready for Opportunity?* (Yes: convert Lead; No: schedule next follow-up or disqualify). | Sales, Training BD, Project BD | Follow-up: `Scheduled` → `Completed` | Timely progression; zero dropped prospects. |
| **9** | **Deal Closure to Revenue Reporting** | Opportunity marked Won | User enters final Won Value & close date → System validates mandatory fields → Creates/updates Revenue record linked to Division & Owner → Updates Monthly/Yearly & Executive dashboards. | Sales, Training BD, Project BD, CEO | Opp: `Negotiation` → `Closed Won` | Accurate division-wise & user-wise revenue. |
| **10** | **Lost Opportunity Recording & Analysis** | Opportunity marked Lost | User selects `Closed Lost` → System enforces mandatory Lost Reason & optional competitor/notes → Updates pipeline (removes from active) → Feeds Lost Analysis report. | Sales, Training BD, Project BD, CEO | Opp: Any active → `Closed Lost` | Actionable win/loss insights for management. |

---

## 7. Conceptual Data Requirements

> **Schema Isolation Requirement:** The existing Supabase database contains a separate `UCT` schema. All THRIVE data **must** reside in its own dedicated `thrive` schema without modifying or interfering with `UCT`. No SQL or table DDL is created in this stage.

### 7.1 Core Conceptual Entities & Relationships
- **User & Role & Permission:** A `User` is assigned one or more `Roles`; each `Role` maps to granular `Permissions` across modules. Each `User` may have one or more personal `EmailAccount` connections (OAuth-scoped).
- **Organisation & Department & Contact:** An `Organisation` (Corporate, College, Institution, etc.) has zero or more `Departments` and one or more `Contacts`. Each `Organisation` and `Contact` has an owning `User`.
- **LeadSource & Campaign:** `LeadSource` classifies origin channels. A `Campaign` targets a division, links to `CreativeAssets`, `LandingPages`, and `AdCampaignRecords`, and generates `Leads`.
- **Lead:** Links to `Contact`, `Organisation`, `LeadSource`, optional `Campaign`, and owning `User`. Upon qualification, a `Lead` converts into an `Opportunity`.
- **Opportunity:** Belongs to a division (`Training BD` or `Project BD`), links to `Organisation`, `Contact`, optional `Lead`, `Campaign`, and owning `User`. Holds division-specific commercial attributes, expected revenue, stage, and Won/Lost outcome.
- **Proposal & Quotation:** One `Opportunity` can have multiple versioned `Proposals` / `Quotations` tracking quoted value, validity, and status.
- **Activity & FollowUp:** Linked polymorphically to `Lead`, `Opportunity`, `Contact`, or `Organisation`, assigned to a `User`, with type (`Call`, `Meeting`, `Email`, `Note`, `Follow-up`), due date, and completion status.
- **EmailRecord & EmailTemplate:** `EmailTemplate` stores reusable HTML templates. `EmailRecord` logs emails sent/received via a user's `EmailAccount`, linked to `Contact`/`Lead`/`Opportunity` and/or an email `Campaign`.
- **LandingPage & FormSubmission:** `LandingPage` stores sandboxed HTML/CSS/JS, versions, and CRM field mappings. `FormSubmission` captures raw payload, validation status, and resulting `Lead` reference.
- **CreativeAsset:** Stores HTML/CSS creative definitions, template metadata, and references to user-uploaded images / official KVJ logo.
- **TelegramRecord:** Stores bot chat bindings, notification logs, and Mini App session/action references linked to `User` or `Lead`.
- **AdCampaignRecord:** Stores channel, manual budget/spend, UTM tracking, and attribution links to `Campaign` and `Leads`.
- **RevenueRecord:** Derived from `Closed Won` `Opportunities`, storing actual won value, currency, close date, division, and owner for reporting.
- **AuditLog:** Immutable record of security-sensitive actions (role changes, deletions, exports, email sync permissions, feature-flag/paid-service approvals).

---

## 8. Business Rules

Rules are classified as **Mandatory (M)** (enforced system-wide) or **Configurable (C)** (adjustable by Super Admin).

1. **Lead Ownership (M/C):** Every Lead must have an assigned owner `(M)`. Unassigned inbound leads (e.g., from landing pages) are routed via configurable round-robin or default division owner `(C)`.
2. **Duplicate Organisations & Contacts (M/C):** Exact email matches on Contacts are flagged/blocked from duplicate creation `(M)`. Fuzzy organisation name and phone matching trigger a merge/link warning `(C)`.
3. **Lead Qualification (M):** A Lead must pass through `Qualified` status (with target division selected) before conversion to an Opportunity `(M)`.
4. **Opportunity Creation (M):** Every Opportunity must be linked to at least one Organisation or Contact, a Division (`Training BD` or `Project BD`), and an owning User `(M)`.
5. **Pipeline Stage Transitions (M/C):** Forward/backward stage movement is logged with timestamp and user `(M)`. Stage names and probabilities are configurable per division `(C)`.
6. **Proposal Tracking (M):** Proposals/Quotations must be versioned and linked to an Opportunity; sending a proposal updates or prompts the Opportunity stage to `Proposal Sent` `(M)`.
7. **Deal Closure (M):** Moving an Opportunity to `Closed Won` requires a non-negative Final Won Value and Close Date `(M)`. Reopening a closed deal requires Super Admin approval `(M)`.
8. **Lost Opportunity Reasons (M):** Moving an Opportunity to `Closed Lost` requires selecting a structured Lost Reason `(M)`.
9. **Revenue Recording (M):** Only `Closed Won` Opportunities contribute to Won Revenue; active Opportunities contribute to Expected/Pipeline Revenue `(M)`.
10. **Follow-up Completion (M/C):** Completing a follow-up requires an outcome note `(M)`. Overdue thresholds and reminder lead times are configurable `(C)`.
11. **User Assignment (M):** Reassigning a Lead, Contact, or Opportunity logs an audit entry and notifies the new owner `(M)`.
12. **Record Visibility (M):** Users only view/edit records permitted by their Role and Ownership/Division scope; Super Admin cannot read private user mailboxes `(M)`.
13. **Campaign Attribution (M/C):** First-touch or last-touch attribution rule is configurable `(C)`, but every Landing Page submission automatically captures UTM/Campaign parameters `(M)`.
14. **Landing Page Lead Capture (M):** All form submissions are validated server-side, rate-limited, and sandboxed from core app/DB access `(M)`.
15. **Email Communication Logging (M):** Only user-authorised emails sent via THRIVE or explicitly linked to a CRM record appear in CRM history; all sync/access events are audited `(M)`.

---

## 9. Revenue and Commercial Requirements

- **Currency:** Configurable system currency, with **INR (₹)** as the proposed default pending owner confirmation.
- **Core Financial & Pipeline Metrics:**
  - **Expected Revenue:** Sum of active Opportunity expected values (supported both unweighted and stage-probability-weighted).
  - **Quoted Value:** Sum of active/latest Proposal values per Opportunity.
  - **Won Deal Value (Actual Revenue):** Sum of `Closed Won` Opportunity final values.
  - **Lost Deal Value:** Sum of `Closed Lost` Opportunity expected/quoted values.
  - **Pipeline Value:** Total open Opportunity value by stage, division, and expected close month.
  - **Conversion Rate:** Lead-to-Opportunity %, Opportunity-to-Won %, and Overall Lead-to-Won %.
  - **Granularity:** Division-wise (Training BD vs. Project BD), User-wise, Monthly, and Yearly breakdowns.
- **Cost-Dependent Metrics (Strict Data-Reliability Rule):**
  - **Lead Acquisition Cost (LAC)** and **Campaign ROI** **must only be calculated** when reliable, complete campaign cost/budget data has been entered.
  - If cost data is missing or partial, THRIVE must display `"Insufficient Cost Data"` (or an explicit reliability warning) rather than misleading numbers.

---

## 10. Non-Functional Requirements

- **NFR-001 (Security):** Role-based access control (RBAC) enforced at both UI and API/data layers; strict isolation of user-created landing page HTML/JS; `thrive` schema isolated from `UCT`.
- **NFR-002 (Privacy):** OAuth tokens and mailbox access scoped per user; Super Admin barred from reading private user emails; opt-out/unsubscribe respected on email campaigns.
- **NFR-003 (Performance):** Standard dashboard and list views should load within 2 seconds under normal team load; paginated queries for large contact/lead lists.
- **NFR-004 (Scalability):** Architecture designed to support a **simulated load-testing objective of up to 1,000 concurrent users**. *Note: This is a testing target, not a guaranteed capacity claim prior to testing actual hosting, Supabase connection pooling, and free-tier limits.*
- **NFR-005 (Reliability):** Graceful handling of external API outages (Gmail/Outlook/Telegram) with retry queues or clear user feedback without data loss.
- **NFR-006 (Backup & Recovery):** Leverage existing Supabase backup capabilities; document RPO/RTO based on the verified Supabase plan tier.
- **NFR-007 (Audit Logs):** Immutable audit trail for user/role changes, record deletions, bulk exports, deal reopens, and paid-feature toggles.
- **NFR-008 (Accessibility):** Keyboard-navigable forms/tables, semantic structure, and WCAG AA contrast compliance where feasible.
- **NFR-009 (Responsive Design):** Full usability on desktop, tablet, and mobile viewports (especially for quick follow-ups, Telegram Mini App views, and dashboards).
- **NFR-010 (Browser Compatibility):** Support latest stable versions of Chrome, Edge, Safari, and Firefox.
- **NFR-011 (Data Validation):** Client-side and server-side validation for emails, phones, dates, currency amounts, and file uploads.
- **NFR-012 (Error Handling):** User-friendly error messages with correlation IDs for troubleshooting; no raw stack traces exposed to end users.
- **NFR-013 (API Rate Limiting):** Respect Gmail, Outlook, and Telegram Bot API rate limits; enforce rate limiting on public landing page form endpoints.
- **NFR-014 (Background Processing):** Throttled email campaigns and scheduled reminders processed asynchronously without blocking UI requests.
- **NFR-015 (Monitoring):** Track system health, failed email/webhook jobs, and free-tier quota usage (DB storage, bandwidth, API calls).
- **NFR-016 (Maintainability):** Modular architecture separating Marketing, CRM, BD Divisions, Communications, and Analytics.

---

## 11. Zero-Cost Requirements

### 11.1 Free & Reused Resources for v1
- **Database:** Reuse existing Supabase project using a dedicated `thrive` schema (isolated from `UCT`). *Dependency: Verify existing Supabase plan limits (storage, row count, connection pool, edge functions).*
- **Hosting:** Reuse existing hosting resources for the main THRIVE app and landing pages. *Dependency: Verify hosting bandwidth, custom domain/subdomain support, and static/SSR limits.*
- **Email:** Use existing user Gmail and Outlook accounts via free official OAuth/APIs, subject to standard provider daily sending limits (~100–500/day depending on account type).
- **Telegram:** Use the official free **Telegram Bot API** and **Telegram Mini Apps** for alerts and lightweight mobile workflows.
- **WhatsApp:** Use free **WhatsApp click-to-chat (`wa.me`)** and sharing links only.
- **Creative Studio:** Built-in HTML/CSS editor using user-uploaded images and the official KVJ Analytics logo.

### 11.2 Deferred / Disabled Chargeable Features

| Feature | v1 Status | Dependency | Possible Cost | Activation Rule |
| :--- | :--- | :--- | :--- | :--- |
| **AI Image Generation** | Disabled | Paid AI image API (OpenAI/Imagen/etc.) | Per-image API fees | Explicit Admin approval required |
| **Paid Bulk Email (SendGrid/SES/Resend)** | Disabled | Transactional/marketing email SaaS | Monthly tier / per-1k emails | Explicit Admin approval required |
| **WhatsApp Business API** | Disabled | Meta WABA / BSP provider | Per-conversation fees | Explicit Admin approval required |
| **Meta / Google / LinkedIn Ad APIs** | Disabled | Paid ad accounts & API access | Ad spend + management overhead | Explicit Admin approval required |
| **Dedicated High-Concurrency Hosting / DB Upgrade** | Deferred | Paid Supabase Pro / scaled hosting | Monthly subscription | Only after load testing & revenue justification |

> **Strict Rule:** THRIVE must **never** automatically upgrade, subscribe to, or activate any paid service. All chargeable features remain locked behind Admin-only configuration flags.

---

## 12. MVP and Phase Prioritisation

**Prioritisation Rationale:** v1 (MVP) focuses on capabilities that directly help KVJ Analytics **capture enquiries, manage prospects, execute follow-ups, convert Training & Project opportunities, and track revenue** at zero additional cost.

| Feature / Module | Classification | Rationale |
| :--- | :--- | :--- |
| **User Auth, Multi-User & Core RBAC** | **MVP** | Essential foundation for secure multi-user access. |
| **CRM (Organisations, Departments, Contacts, Deduplication)** | **MVP** | Core data backbone for all commercial activities. |
| **Leads & Enquiries Management** | **MVP** | Direct revenue driver; captures and qualifies prospects. |
| **Training BD Pipeline & Proposals** | **MVP** | Core KVJ Analytics revenue division. |
| **Project & Consulting BD Pipeline & Proposals** | **MVP** | Core KVJ Analytics revenue division. |
| **Sales Pipeline & Deal Closure (Won/Lost)** | **MVP** | Converts enquiries into tracked revenue. |
| **Follow-ups & BD Activity Management** | **MVP** | Prevents lead leakage; high daily team utility. |
| **Landing Page Management (HTML/CSS/JS + Form-to-CRM)** | **MVP** | Zero-cost inbound enquiry engine. |
| **1:1 Gmail/Outlook Integration & CRM Logging** | **MVP** | Essential for daily sales/BD outreach using existing accounts. |
| **WhatsApp Click-to-Chat Links** | **MVP** | Zero-cost, trivial complexity, high outreach value. |
| **Core Revenue & Pipeline Dashboards** | **MVP** | Gives CEO/Admin immediate commercial visibility. |
| **Marketing Campaigns & Source Attribution** | **MVP** | Needed to track where leads come from. |
| **HTML Email Templates & Throttled Newsletters** | **Phase 2** | Valuable for scale, but 1:1 email + landing pages cover v1 launch. |
| **In-App HTML/CSS Creative Studio** | **Phase 2** | Useful for marketing efficiency; external/simple HTML works for MVP. |
| **Telegram Bot Notifications & Mini App** | **Phase 2** | High convenience for mobile follow-ups; not blocking core CRM launch. |
| **CSV Bulk Import/Export & Advanced Duplicate Merge** | **Phase 2** | Important for migration/scale; basic create/import suffices for MVP. |
| **Advertising & Social Media Planning Module** | **Phase 2** | Manual tracking can wait until core pipeline is live. |
| **Automated Meta/Google/LinkedIn Ad Integrations** | **Future** | Requires paid ad spend and API approvals. |
| **Paid Bulk Email / WhatsApp Business API / AI Creatives** | **Future** | Excluded from zero-cost v1; requires Admin approval & revenue. |
| **1,000-User Load Testing & Capacity Scaling** | **Future** | Long-term benchmark after MVP validation. |
| **LMS, Attendance, Payroll, Task/Project Delivery** | **Excluded** | Permanently out of THRIVE scope. |

---

## 13. Acceptance Criteria

Each criterion below is designed to be directly testable:

1. **AC-01 (Lead Creation & Assignment):** An authorised user can create a Lead with a Lead Source, link it to an Organisation/Contact, and assign it to an owner; the owner receives a notification.
2. **AC-02 (Duplicate Prevention):** Attempting to create a Contact with an email already in THRIVE triggers a duplicate warning/block and offers to link the existing record.
3. **AC-03 (Lead-to-Opportunity Conversion):** A `Qualified` Lead can be converted into either a Training BD or Project BD Opportunity while retaining all prior notes and activity history.
4. **AC-04 (Division Isolation):** Training BD and Project BD opportunities are tracked in their respective division pipelines with division-specific fields, and cross-division access is restricted per RBAC.
5. **AC-05 (Follow-up Lifecycle):** A user can schedule a follow-up on a Lead/Opportunity, see it highlighted when overdue, and mark it `Completed` only after entering an outcome note.
6. **AC-06 (Landing Page Security & Lead Capture):** A published user-created HTML/CSS/JS landing page renders in desktop/mobile preview, executes in an isolated sandbox without access to THRIVE's core DB/session, and its form submission creates a deduplicated CRM Lead.
7. **AC-07 (Deal Closure & Revenue Reporting):** Marking an Opportunity `Closed Won` with a final value updates Won Revenue in division-wise, user-wise, and monthly reports; marking `Closed Lost` fails unless a Lost Reason is selected.
8. **AC-08 (RBAC & Mailbox Privacy):** Users cannot view, edit, or delete records outside their role permissions, and a Super Admin cannot read another user's private Gmail/Outlook mailbox content.
9. **AC-09 (Zero-Cost Enforcement):** All paid integrations (AI image generation, paid email/WhatsApp APIs, paid ad APIs) are disabled by default and cannot be activated without explicit Admin action.
10. **AC-10 (Schema Isolation):** All THRIVE operations target only the `thrive` schema and leave the existing `UCT` schema untouched.

---

## 14. Dependencies and Risks

| Dependency / Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| **Unverified Existing Supabase & Hosting Limits** | Free/existing tier limits (connections, storage, bandwidth) may constrain concurrency or asset uploads. | Audit exact plan quotas before technical design; enforce file-size limits and pagination. |
| **Gmail / Outlook Daily Sending Limits** | Bulk outreach could trigger temporary account suspension. | Enforce configurable daily send caps, throttling, and opt-out compliance. |
| **Sandboxed Landing Page Security** | User-pasted JS could introduce XSS or data-leak risks if improperly hosted. | Serve published landing pages from an isolated origin/sandboxed domain or strict CSP/iframe isolation. |
| **Scope Creep into Delivery/Task Management** | Adding LMS, attendance, or project delivery features bloats THRIVE and duplicates existing apps. | Enforce Section 2.2 Excluded Scope strictly during UI/UX and architecture reviews. |
| **Incomplete Cost Data for ROI/LAC** | Misleading ROI figures if ad spend is not consistently logged. | Display explicit data-completeness warnings and disable ROI when cost data is missing. |

---

## 15. Assumptions and Unresolved Questions

### 15.1 Key Assumptions
1. Existing Supabase (`thrive` schema alongside `UCT`) and hosting resources can accommodate v1 MVP traffic at zero additional cost.
2. The official KVJ Analytics logo and initial Super Admin email will be provided by the owner prior to implementation/configuration.
3. Users will authenticate their own existing Gmail/Outlook accounts for email features.
4. Separate existing applications will continue to handle LMS, attendance, payroll, and internal task/project delivery.

### 15.2 Unresolved Questions (Requiring Owner Input Before Architecture/Implementation)
1. **Default Currency:** Confirm whether **INR (₹)** should be the default currency and whether multi-currency quoting (e.g., USD) is needed in v1.
2. **Existing Supabase & Hosting Specs:** What are the exact tier limits, region, and hosting provider details for the existing infrastructure?
3. **Landing Page Domain/Subdomain:** Will published landing pages be served on a separate subdomain/origin to guarantee strict security isolation at zero extra cost?
4. **Official Brand Assets:** When will the official KVJ Analytics logo file and brand colour palette be placed in the project folder?
5. **Legacy Data Migration:** Are there existing Excel/CSV contact or lead sheets that must be imported at v1 launch?
6. **Team Visibility Model:** Within Sales, Training BD, and Project BD, should executives see only their own records or all records within their division?

---

## 16. Final Scope Confirmation

This Business Requirements & Scope Definition is consistent with [01-product-vision.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/01-product-vision.md). All 11 business modules, 6 user roles, 10 end-to-end workflows, conceptual entities, business rules, revenue requirements, non-functional requirements, zero-cost guardrails, phase classifications, and acceptance criteria are defined without introducing application code, database DDL, paid services, or excluded operational modules.

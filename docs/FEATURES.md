# Thrive — Complete Feature Specification (Tailored Blueprint)

> **Company Profile:** Data Analytics & Reports Automation company delivering **College Trainings** (Excel, Power BI, SQL, Python, etc.), **Online & In-Office Courses**, **Analytics/Automation Client Projects**, and **Corporate Trainings**.  
> **Status:** Draft v2 tailored to company workflow — confirm final tweaks below before starting **Phase 3 (UI/UX Build)**.

---

## 1. Visual Segment Identity (Light Theme + Bold Glassmorphism)

Each business segment has a distinct bold accent color for instant visual scanning across dashboards, calendars, badges, and charts:

| Area | Bold Accent | Color |
| :--- | :--- | :--- |
| **Brand / Work & Planner** | Electric Indigo → Violet | `#4F46E5` → `#7C3AED` |
| **College Trainings** | Bright Sky / Royal Blue | `#0EA5E9` / `#2563EB` |
| **Online & Office Courses** | Vivid Emerald | `#10B981` |
| **Client Projects (Analytics & Automation)** | Vibrant Teal / Cyan | `#06B6D4` |
| **Corporate Trainings** | Bold Amber / Orange | `#F59E0B` |
| **Marketing & Growth** | Hot Coral / Magenta | `#F43F5E` / `#DB2777` |

---

## 2. Sidebar Navigation & Module Architecture

### A. Command Dashboard (`Dashboard`)
- **Company Financial Pulse (Configurable currency, default `INR ₹`):**
  - Total Contracted Value, Total Payment Received, Pending Receivables, Total Expenses, **Net Profit & Margin %** — filterable by segment (`All`, `Colleges`, `Courses`, `Client Projects`, `Corporate`) and time period (`This Month`, `Quarter`, `Year`).
- **🔥 YoY Renewal Radar (Quick Alert Card):**
  - Highlights colleges trained in the **previous year** for the **current month + next 2 months** (e.g., in Dec/Jan → shows last year's Jan & Feb colleges needing follow-up now!).
- **Today's Master Daily Planner:** Aggregated time blocks & top follow-ups pulled from every segment.
- **Pipeline Funnel & Revenue Mix Charts** (Recharts): revenue & profit by segment, lead conversion trends, active marketing spend vs leads.
- **Upcoming Deadlines & Overdue Payments Alert.**

---

### B. Projects & Tasks (`Work & Planner` — Single Unified Tab)
Unified under **one sidebar tab** with smooth `layoutId` subtabs:
1. **Projects:** Overview grid/table of internal & client delivery projects with progress, milestones, owner, deadline, and linked segment.
2. **Board (Kanban):** Drag-and-drop columns (`Backlog`, `To Do`, `In Progress`, `In Review`, `Done`), filterable by segment, project, assignee, priority.
3. **List:** Sortable, filterable task table with inline status/priority updates.
4. **My Tasks:** Focused personal queue (`Overdue`, `Today`, `Upcoming`, `Completed`).
5. **Calendar (Google Calendar-style Time Blocking):**
   - **Day / Week / Month views** with interactive hourly time slots.
   - Create both **Events** (college calls, demos, meetings, training sessions, client reviews) and **Tasks** (time-boxed work blocks).
   - Color-coded by business segment, resize/edit durations, toggle visibility of segment planners & marketing publish dates.
- **Slide-over Task Drawer:** Title, description, checklist/subtasks, priority, due date, assignee, segment link, comments, activity.

---

### C. College Trainings (`Colleges` — Dedicated Segment Tab)
Subtabs:
1. **Sales Pipeline (College + Department Level):**
   - Support **multiple departments per college** (e.g., CSE, IT, Commerce, MBA, BBA, ECE) with separate contacts (HOD, Placement Officer, Coordinator), department stage, and probability.
   - Pipeline stages: `Prospect` → `Contacted` → `Pitch / Proposal` → `Follow-Up` → `Confirmed` → `Training Active` → `Completed` → `Lost`.
   - Switch between Kanban Pipeline and Filterable Table views (filter by city/region, department, course, assigned owner).
2. **Batches & Courses:**
   - Multiple **batches** under each college/department with course (`Excel`, `Power BI`, `SQL`, `Python`, `Reports Automation`, custom), dates, trainer, student count, training progress `%`, and status (`Upcoming`, `Ongoing`, `Completed`).
3. **Payments, Expenses & Profit:**
   - Per-college and per-batch ledger:
     - **Total Payment Amount** (contract value)
     - **Payment Received** (supports multiple installments/tranches + payment dates/mode)
     - **Pending Balance** (auto-calculated)
     - **Expenses** (itemized: trainer fee, travel, accommodation, course materials, referral/misc)
     - **Total Profit** (`Total Amount - Expenses`) & **Realized Profit** (`Received - Expenses`) + Profit Margin `%`
   - Payment status pills: `Unpaid`, `Partial`, `Paid`, `Overdue`.
4. **Follow-Ups (YoY Renewal Engine):**
   - Smart rolling **Previous Year + Next 2 Months** view (e.g., select any target month/window, default: *This Month + Next 2 Months* compared against **last year**).
   - Shows college, department, last year's course & batch count, student count, revenue/profit, past contact, **Renewal Status** (`Not Contacted`, `Reached Out`, `Proposal Sent`, `Renewed`, `Declined`), next follow-up date, and quick action to create a **new batch/deal** or **log a call**.
5. **Daily Planner (Colleges):**
   - Today's focused college calls, YoY follow-ups due, batch checkpoints, and **time-blocked agenda** (synced to master Calendar).

---

### D. Online & In-Office Courses (`Courses` — Student Segment Tab)
Subtabs:
1. **Leads & Pipeline:**
   - Enquiry tracking (`New Lead` → `Counseling / Demo` → `Follow-Up` → `Enrolled` → `Lost`), source channel (`Instagram`, `Meta Ads`, `Google Ads`, `Referral`, `College Alumni`, `Website`, `Walk-in`), preferred mode (`Online`, `In-Office`, `Hybrid`), course interest.
2. **Batches & Students:**
   - Batch management (course, mode, start/end dates, schedule, capacity vs enrolled, trainer, classroom/link, progress).
   - Student enrollment roster with attendance/completion progress.
3. **Fees, Expenses & Profit:**
   - Student fee tracking: Course Fee, Discount, Net Fee, Installments Paid, Pending Due, Expense allocation, and Net Profit per batch.
4. **Daily Planner (Courses):**
   - Today's student follow-ups, demo calls, fee reminders, class schedule, and time blocks.

---

### E. Client Projects (`Client Projects` — Analytics & Automation Delivery)
Subtabs:
1. **Lead & Sales Pipeline:**
   - Find & win client projects (`Lead` → `Discovery` → `Proposal Sent` → `Negotiation` → `Won / Kickoff` → `Lost`).
2. **Active Projects & Delivery:**
   - Service type (`Power BI Dashboard`, `Excel Automation`, `SQL / ETL`, `Reporting Automation`, `Custom Analytics`), client details, milestones, linked tasks from `Work & Planner`, delivery checklist, handover/sign-off status.
3. **Payments, Expenses & Profit:**
   - Contract Value, Milestone Invoices/Advance Received, Pending Balance, Project Expenses (tools, contractors, travel), **Total Profit & Margin**.
4. **Daily Planner (Client Projects):**
   - Today's prospecting calls, client check-ins, build/delivery time blocks.

---

### F. Corporate Trainings (`Corporate` — B2B Training Segment)
Subtabs:
1. **Sales Pipeline:**
   - Company directory + HR/L&D contacts, stages (`Prospect` → `Contacted` → `Needs Analysis` → `Proposal Sent` → `Confirmed` → `Training Active` → `Completed` → `Lost`).
2. **Programs & Batches:**
   - Training topic, mode (`On-Site`, `Virtual`, `Hybrid`), trainer, participant count, dates, progress & feedback summary.
3. **Payments, Expenses & Profit:**
   - Total Fee, Received, Pending, Expenses, **Total Profit & Margin**.
4. **Daily Planner (Corporate):**
   - Today's B2B outreach, proposals, training prep, and time blocks.

---

### G. Marketing Tracker (`Marketing` — Aggressive Growth Engine)
Cross-segment marketing hub (filterable by `All`, `Colleges`, `Courses`, `Client Projects`, `Corporate`):
1. **Campaigns:**
   - Segment tag, channel (`Instagram`, `Meta Ads`, `Google Ads`, `YouTube`, `LinkedIn`, `WhatsApp`, `Email`, `Outreach / Cold Calls`, `Events / Seminars`), owner, dates, status (`Draft`, `Scheduled`, `Live`, `Paused`, `Completed`), Budget vs Spend, Leads, Enrollments/Deals, CPL & ROI.
2. **Social Media Content Planner:**
   - Dedicated planner with **Board (Pipeline)**, **Calendar**, and **List** views.
   - Workflow stages: `Idea` → `Scripting` → `Design / Edit` → `Review` → `Scheduled` → `Published`.
   - Platforms: `Instagram`, `LinkedIn`, `YouTube`, `Facebook`, `X / Twitter`, `WhatsApp`.
   - Formats: `Reel`, `Carousel`, `Static Post`, `Short / Video`, `Story`, `Article / Text`.
   - Captures hook, caption, hashtags, CTA, creative/drive link, scheduled date & time, assigned creator, linked segment (`Colleges`, `Courses`, `Client Projects`, `Corporate`), and publish link.
3. **Performance & Budget Analytics:**
   - Spend vs Leads vs Revenue by Channel & by Segment, content output, manual daily/weekly KPI logging (free-tier friendly, no paid APIs).
4. **Daily Planner (Marketing):**
   - Today's posting tasks, ad checks, outreach targets, content shoots, and time blocks.

---

### H. Team & Settings (with Masters)
- **Team:** Directory of `Admin` and `Member` accounts, segment ownership, workload overview, invite & role management (Admin only), plus **per-member `Can View Financials` permission toggle** (Admin & specified Members only).
- **Settings & Masters:**
  - Workspace name, **configurable currency (default `INR ₹`)**.
  - **Course Master** (full CRUD: `Excel`, `Power BI`, `SQL`, `Python`, `Tableau`, `Reports Automation`, `Data Analytics Bootcamp`, etc.).
  - **Department Master** (`CSE`, `IT`, `Commerce`, `MBA`, `BBA`, `ECE`, `Mechanical`, etc.).
  - **Channel Master** (`Instagram`, `LinkedIn`, `YouTube`, `Meta Ads`, `Google Ads`, `WhatsApp`, `Email`, etc.).

---

## 3. Role-Based Access (`Admin` + `Member`)

| Capability | Admin | Member |
| :--- | :---: | :---: |
| Create/edit/archive Projects, Campaigns, Deals & Batches | Yes | Update assigned items |
| Manage Tasks, Follow-ups, Social Content & Daily Planners | Yes | Yes |
| View/edit **Payments, Expenses & Total Profit** | Yes | **Only if granted (`canViewFinancials`)** |
| Invite/remove team, change roles & toggle financial access | Yes | No |
| Workspace settings & Masters (courses, departments, channels) | Yes | No |

---

## 4. Proposed Supabase Database Schema (Phase 4 Preview)

All tables protected with **Row Level Security (RLS)**:
- `profiles` — Team users + `role` (`admin` \| `member`)
- `workspace_settings` — Default currency (`INR`), course list, channels, visibility flags
- `organizations` — Colleges (with city/region) & Corporate clients (`type`: `college` \| `corporate` \| `client`)
- `organization_departments` — Departments inside a college (e.g., CSE, MBA) + stage & YoY reference
- `contacts` — HODs, placement officers, HR/L&D, client decision-makers
- `deals` — Unified or typed sales pipelines across Colleges, Corporate & Client Projects
- `training_batches` — Batches for Colleges, Online/In-Office Courses, and Corporate (course, mode, progress, trainer, start/end dates)
- `students` & `enrollments` — Leads/students for Online & In-Office courses + attendance/completion
- `financial_entries` — Income/payments received (with installment date, method) & itemized expenses linked to any batch/project/deal → powers auto-calculated **Pending & Profit**
- `follow_ups` — Call notes, next follow-up date, YoY renewal status linked to org/dept/batch
- `tasks` & `task_comments` — Unified tasks linked optionally to segment/project/batch/campaign
- `calendar_events` — Google Calendar-style Events & time-blocked Tasks (powering both the master Calendar and **every section's Daily Planner**)
- `campaigns`, `content_items`, `campaign_metrics` — Marketing Tracker across all segments
- `activity_logs` — Audit/activity feed

---

## 5. Final Quick Check Before Phase 3 (UI/UX Build)

Everything above is ready to build into a super crisp, interactive, glassmorphic Phase 3 UI/UX with rich realistic data (Indian colleges, INR ₹ budgets/profits, Power BI/Excel batches, YoY Jan/Feb renewal alerts, Online & In-Office student cohorts, Analytics projects, Corporate trainings, and Google Calendar-style time blocking).

Please confirm these 3 quick preferences:
1. **Member visibility on money/profits:** Should `Members` be **hidden from Profit & Expense numbers** (Admin-only), or can they see Total Payment / Pending too?
2. **Courses/Topics list to pre-seed:** Besides `Excel` and `Power BI`, what other core courses do you offer (e.g., `SQL`, `Python`, `Tableau`, `Reports Automation`, `Data Analytics Bootcamp`)?
3. **Ready to start Phase 3 (UI/UX Build)?** Once you say go (or tweak anything above), I'll scaffold the Next.js + Tailwind v4 + Framer Motion project and build the complete **Light Theme + Bold Colors + Glassmorphism** experience with mock data.

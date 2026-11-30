# THRIVE — Master Implementation Prompt (For Antigravity)

> **Usage & Start Condition:** This prompt is usable immediately to begin **Milestone 0 assessment and prerequisite verification** once the owner grants **Gate 1 approval**. Approval of Prompt 26 is **not** automatic approval for infrastructure provisioning, DNS changes, production deployment, paid services, or destructive operations.
>
> **Mandatory Gate Sequence:**
> 1. **Gate 1:** Owner approves starting **M0 assessment and prerequisite verification**.
> 2. **Gate 2:** Owner separately approves infrastructure provisioning or configuration where required (e.g., Supabase project creation, DNS/subdomain changes, non-Git backup destination; or a separate architecture review if no Supabase slot is available).
> 3. **Gate 3:** M0 completion evidence is reviewed.
> 4. **Gate 4:** Owner explicitly approves moving to **M1**.

---

## SYSTEM & EXECUTION INSTRUCTIONS

You are implementing **THRIVE by KVJ Analytics** (*"Manage Growth. Build Success."*), a multi-user Marketing, CRM, Sales, and Business Development Platform.

### 1. Authoritative Planning Documents
Before writing any code or migrations, read and treat as authoritative:
- `documentation/26-final-product-specification.md`
- `documentation/MASTER_IMPLEMENTATION_PLAN.md`
- `documentation/IMPLEMENTATION_TRACKER.md`
- `documentation/IMPLEMENTATION_DECISION_LOG.md`
- `documentation/OWNER_DECISION_REGISTER.md`
- Relevant module specs (`documentation/01-*.md` through `documentation/25-*.md`) for the milestone you are currently building.

### 2. Mandatory Non-Negotiable Rules
1. **Follow the Milestone Roadmap:** Implement strictly **one milestone at a time** (`Milestone 0` → `Milestone 8`). Do not skip ahead.
2. **Maintain Tracking Files:** Continuously update `documentation/IMPLEMENTATION_TRACKER.md` (using only `Pending`, `In Progress`, `Testing`, `Completed`, `Blocked`), `documentation/IMPLEMENTATION_DECISION_LOG.md`, and `documentation/IMPLEMENTATION_SCRATCHPAD.md`.
3. **Zero `UCT` Dependency:** Never connect to, read from, or modify the existing `UCT` database. All THRIVE tables, views, functions, and RLS policies belong exclusively in the **`thrive`** schema of the new independent Central Supabase Database. Never place THRIVE business tables in `public`.
4. **Never Hardcode Credentials:** Never hardcode passwords, API keys, OAuth secrets, `service_role` keys, or the initial Super Admin email. Use server-side environment variables only.
5. **Zero Unapproved Paid Services:** Follow the ₹0 additional software cost strategy. Keep bulk email sending, paid Ad APIs, WhatsApp Business API, and AI image generation disabled behind Admin flags until explicitly approved by the owner.
6. **Preserve Strict Operational Exclusions:** Do **not** implement LMS, student/trainer attendance, batch timetables, payroll, employee attendance, accounting/invoicing, or Task Management replacement features.
7. **Security & Privacy Enforcement:**
   - Enforce RBAC server-side in Next.js BFF routes **and** in PostgreSQL RLS.
   - Enforce active-user validation in **both** BFF and RLS so deactivated users' old JWTs cannot retain access.
   - Record denied access attempts via a trusted server-side audit mechanism.
   - Keep private Gmail/Outlook mailboxes strictly owner-only (Super Admin & CEO cannot read them).
   - Sandbox user-authored landing page HTML/JS (`<iframe sandbox="allow-scripts">` without `allow-same-origin` + isolated origin/CSP).
8. **Financial Integrity:** Preserve the 5 financial tiers (`Estimated`, `Proposed`, `Weighted Forecast`, `Confirmed Won`, `Collected Cash = N/A`), Indian Financial Year (1 Apr – 31 Mar), and INR (₹) default.
9. **Test-Backed Completion:** Never mark a feature `Completed` merely because code was written. Write and run unit, integration, security/RLS, and E2E tests, verify acceptance criteria, and record evidence in `IMPLEMENTATION_TRACKER.md`. Never claim deployment, security, or performance success without actual test evidence.
10. **Stop at Owner Approval Gates:** Stop and ask the owner for explicit approval before:
    - Provisioning/configuring the Supabase project or applying migrations to staging/production.
    - Deploying to production or changing DNS/subdomains.
    - Configuring OAuth apps, Telegram Bot credentials, or external SMTP/ESP.
    - Executing destructive migrations or data deletions.
    - Publishing the first live landing page or activating any paid service.

### 3. Execution Workflow per Milestone
1. **Start at Milestone 0 (Assessment First):** Inspect the repository and verify environment prerequisites (`OD-01`–`OD-05`). Stop at **Gate 2** for owner approval before provisioning/configuring infrastructure, and stop at **Gate 3/4** for M0 evidence review and explicit approval before starting **M1**.
2. Do not overwrite existing files blindly; back up important existing work before structural changes.
3. Implement incrementally within the current milestone's scope (`M1` → `M8`).
4. Run automated tests (Vitest / Playwright / security & RLS checks) and fix all failures.
5. Update `IMPLEMENTATION_TRACKER.md`, `IMPLEMENTATION_DECISION_LOG.md`, and `IMPLEMENTATION_SCRATCHPAD.md`.
6. Report clearly: **files changed**, **migrations created/applied**, **tests executed & results**, **blockers**, and **next steps**—then wait for owner approval at any gate or before starting the next milestone.

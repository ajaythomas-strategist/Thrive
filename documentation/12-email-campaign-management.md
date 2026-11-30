# THRIVE — Email Campaign Management

**Document Status:** Planning Stage 12 (Prompt 12)  
**Product:** THRIVE by KVJ Analytics  
**Module:** Email Campaign Management (`thrive` schema)  
**Primary References:**  
- [05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md)  
- [06-organisation-department-contact-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/06-organisation-department-contact-management.md)  
- [07-crm-lead-generation.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/07-crm-lead-generation.md)  
- [08-marketing-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/08-marketing-management.md)  
- [09-gmail-outlook-integration.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/09-gmail-outlook-integration.md)  
- [10-unified-inbox-communication-history.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/10-unified-inbox-communication-history.md)  
- [11-html-email-designer.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/11-html-email-designer.md)

---

## 1. Business Objective

Enable KVJ Analytics to plan, target, approve, execute, and measure **permission-based Email Campaigns** that generate enquiries, promote training programmes and consulting services, nurture prospects, and attribute conversions to revenue—while strictly enforcing consent, unsubscribe/suppression rules, RBAC isolation, and zero-cost infrastructure discipline.

---

## 2. Campaign Lifecycle

### 2.1 Categories Supported
`Online Training Promotion`, `College & Institutional Outreach`, `Corporate Training`, `Data Analytics & BI Services`, `Excel Automation Services`, `Software & Technology Solutions`, `Consulting Services`, `Newsletter`, `Event Promotion`, `Lead Nurturing`, `Follow-up Campaign`, `General Business Promotion`.

### 2.2 Lifecycle & Transition Rules
`Draft` → `Planned` → `Approved` *(when required)* → `Scheduled` → `Sending` → `Sent` → `Completed` *(or `Paused` / `Cancelled` / `Failed`)*.
- Only `Approved` (or governance-exempt zero-budget campaigns with a configured delivery provider) may enter `Scheduled` or `Sending`.
- `Sending` cannot be re-triggered once entered (prevents duplicate campaign sends).
- `Paused` may resume to `Sending` or transition to `Cancelled`.

---

## 3. Campaign Creation Workflow

1. **Metadata:** Name, Objective, Category, Description, Owner, Linked Marketing Campaign (Prompt 08), Budget, Expected Enquiries/Conversions/Revenue.
2. **Audience Selection:** Build/select CRM Segment → preview eligible vs. suppressed counts.
3. **Email Composition:** Select published template (Prompt 11) → clone snapshot → configure Subject, Preview Text, Sender Name, Reply-To, Merge Fields, Unsubscribe Footer.
4. **Validation & Test Send:** Validate links, merge fallbacks, and send Test Email via user's Prompt 09 mailbox.
5. **Approval & Schedule:** Route for approval if required → schedule or hold if bulk delivery provider is not yet configured.

---

## 4. Audience Segmentation

Recipients are queried dynamically from authorised THRIVE CRM records (`Contacts` / `Leads`):
- **Supported Filters:** Lead Status, Lead Temperature, Lead Source, Category, Division (`Training BD` / `Project BD`), Organisation, Department, Location, Industry, Contact Type, Campaign History, Previous Engagement, Last Contact Date, Consent Status, Tags, and approved custom fields.
- **Controls:** Save reusable segments, preview matching recipients, exclude specific contacts, deduplicate by lowercase email address, and refresh dynamic counts immediately before sending.
- **Privacy & RBAC:** Audience selection respects division isolation and never exposes private employee mailboxes or arbitrary unapproved external lists.

---

## 5. Consent and Suppression Architecture

**Mandatory Security & Compliance Requirement (MVP):**
- **Consent Tracking:** Store `marketing_consent_status` (`Consented`, `Unknown/Not Consented`, `Withdrawn`), `consent_source`, `consent_timestamp`, and `consent_evidence`. **Presence in CRM never implies marketing consent.**
- **Global Suppression List:** Tracks `Unsubscribed`, `Hard Bounced`, `Invalid Email`, and `Spam Complaint` (where provider reports it). Checked **immediately before queuing and again before dispatch**; cannot be bypassed by audience filters.
- **Communication Types:** Clearly separate **Promotional / Newsletter / Nurturing** (requires consent + working unsubscribe link) from genuinely **Transactional** replies (handled 1:1, never used to disguise marketing).
- **Public Unsubscribe Endpoint:** Signed, single-click unsubscribe URL (`/api/public/unsubscribe?token=...`) with no direct DB access, updating suppression immediately and recording an immutable audit entry.
- **Legal Validation Note:** Before production launch, KVJ Analytics must validate compliance with India's **Digital Personal Data Protection (DPDP) Act, 2023** (explicit consent/notice & withdrawal) and international rules (**CAN-SPAM / GDPR**) where contacting overseas prospects. THRIVE provides technical controls, not automatic legal compliance.

---

## 6. Bulk Email Delivery Architecture

- **Critical Rule:** **Do NOT use individual employees' Gmail/Outlook OAuth accounts (Prompt 09, 50/user/day cap) as bulk marketing delivery infrastructure.**
- **Supabase Clarification:** Supabase Edge Functions are compute triggers, **not** an email delivery service.
- **Architectural Separation:** THRIVE separates **Campaign Management & Queueing** (always active in `thrive`) from the **Delivery Provider Adapter** (pluggable SMTP / HTTP ESP adapter).
- **Safe Fallback:** If no approved bulk delivery provider is configured at launch, users can still create campaigns, build segments, compose emails, and send 1:1 tests—while **Bulk Sending remains disabled** (never simulating fake delivery).

---

## 7. Zero-Cost Delivery Feasibility

| Delivery Option | Classification | Constraints & Cost Notes |
| :--- | :--- | :--- |
| **THRIVE Campaign Prep, Segmentation, Consent & Queue** | **Available using existing resources** | Zero extra cost; runs on Next.js BFF + Central Database `thrive` schema. |
| **Existing Approved Company SMTP Relay** *(if KVJ already owns one)* | **Requires external configuration** / **Free with limitations** | Subject to existing host/domain daily limits and SPF/DKIM/DMARC setup. |
| **External ESP Free Tier (e.g., Resend / Brevo / Mailgun free tier)** | **Free with limitations** / **Requires external configuration** | Strict daily/monthly caps (e.g., ~100–300/day), requires domain DNS (SPF/DKIM) & explicit owner setup. |
| **Dedicated ESP Paid Tier (for scale/webhooks/reputation)** | **Requires paid subscription** | Monthly fee based on volume; **disabled until explicit owner approval**. |
| **Personal Gmail/Outlook OAuth for Bulk Blasts** | **Not recommended** | Violates provider anti-abuse terms and risks suspending employee business mailboxes. |

---

## 8. Template Integration

Consumes published templates from **Prompt 11**:
- Selecting a template creates a **campaign-specific snapshot** (`campaign_html`, `campaign_design_json`) so editing campaign copy never mutates the shared library template.
- Validates all merge fields (HTML-escaped with fallbacks), checks links, enforces the unsubscribe footer, and supports sample-recipient preview + 1:1 test send.

---

## 9. Campaign Approval and Scheduling

Aligned with **Prompt 08**:
- **Zero-Budget Organic Campaigns:** Exempt from heavy approval if budget = `₹0` and volume is within Admin-set safety limits.
- **Approval Required:** Any campaign with `budget > ₹0`, or exceeding a configurable recipient threshold, requires **CEO / Management** or **Super Admin** approval.
- **Scheduling Controls:** Supports immediate or scheduled dispatch (only when an approved bulk provider is active), enforces unique `idempotency_key` to prevent duplicate scheduling/sending, and supports `Pause` / `Cancel` mid-flight.

---

## 10. Queue and Retry Architecture

- **Per-Recipient Queue (`thrive.email_campaign_recipients` / `background_jobs`):** Each eligible recipient gets an individual record with `idempotency_key = hash(campaign_id + contact_id)`.
- **Batching & Rate Limiting:** Worker processes small batches respecting provider per-second and daily quotas.
- **Retries & Dead-Letter:** Transient 429/5xx errors retry with exponential backoff; permanent 4xx/invalid-address errors mark `Failed`/`Bounced` immediately and update suppression if hard-bounced.

---

## 11. Delivery Status Model

Each recipient record tracks exact, honest states:
`Pending` → `Queued` → `Processing` → `Accepted by Provider` → `Delivered` *(only when confirmed by provider webhook)* | `Bounced` | `Rejected` | `Failed` | `Unsubscribed` | `Skipped` | `Suppressed`.  
*(Submitting an API request marks `Accepted by Provider`, never `Delivered` unless provider confirmation exists.)*

---

## 12. Engagement Tracking

- **Configurable Tracking:** Optional open pixel and click-tracking redirects (`/api/public/t/c/...` with strict destination URL allowlist/signature validation to prevent open-redirect abuse).
- **Honest Limitations:** Email client image proxies (e.g., Apple Mail Privacy Protection, Gmail proxy) and corporate security link-scanners inflate opens/clicks. THRIVE labels these as **estimated engagement**, never as proof of human reading, and does not require open tracking to run campaigns.

---

## 13. CRM and Lead Attribution

Integrated with **Prompt 07**:
- Campaign links carry `utm_source`, `utm_medium`, `utm_campaign`.
- Landing page submissions or replies attribute Leads without overwriting immutable `Original Lead Source`, recording `Latest Lead Source` and `campaign_touchpoints`, and avoiding duplicate Contacts/Organisations.

---

## 14. Revenue Analytics

- **Delivery Metrics:** Selected, Eligible, Suppressed, Queued, Accepted, Delivered *(if confirmed)*, Failed, Bounced.
- **Engagement Metrics:** Unique Opens, Clicks, Unsubscribes, Replies, Click-to-Eligible Rate.
- **Business Metrics:** Campaign-Sourced Leads, Campaign-Influenced Leads, Qualified Leads, Opportunities Created, Proposals, Conversions, Expected & Actual Won Revenue.
- **Attribution Integrity:** Never claims revenue from an open/click alone; only `Closed Won` Opportunities linked to attributed Leads count toward Won Revenue; zero-spend campaigns display `"Zero-Spend (Organic)"` instead of misleading ROI.

---

## 15. Follow-up Workflows

- **MVP:** Generate manually reviewed follow-up lists (e.g., *"Clicked CTA but no enquiry"* or *"Replied / Interested"*) for BD teams to schedule Prompt 23 follow-ups.
- **Phase 2:** Automated multi-step drip/nurture sequences (strictly gated by consent, frequency caps, suppression checks, and an active delivery provider).

---

## 16. Frequency and Safety Controls

- **Frequency Cap:** Configurable max promotional emails per recipient per rolling window (e.g., max 2 per 7 days).
- **Auto-Pause Thresholds:** Automatically pause campaign if hard bounce rate or complaint rate exceeds Admin thresholds (e.g., >5% bounces).
- **Separation from Prompt 09:** The 50/user/day personal mailbox cap remains strictly isolated from bulk campaign quotas.

---

## 17. RBAC and Privacy

Following Prompt 05:
- **Marketing Team:** Create, edit, segment, schedule, pause/cancel, view Marketing analytics.
- **Super Admin / CEO:** Approve paid/large campaigns, view company-wide analytics, manage suppression/delivery settings.
- **Sales / Training BD / Project BD:** View active campaigns & attributed leads within their division; cannot bypass Training BD / Project BD isolation or access private employee mailboxes.

---

## 18. Database Conceptual Model

All entities belong exclusively to the **`thrive` schema** in the independent Central Database (no `UCT`, no `public`, no SQL/DDL here):
- `thrive.email_campaigns` → metadata, template snapshot, sender config, status, approver, counts.
- `thrive.email_segments` → saved dynamic CRM filter definitions.
- `thrive.email_consent_records` → contact consent status, source, timestamp, evidence.
- `thrive.email_suppression_list` → global suppressed emails, reason (`unsubscribed`, `hard_bounce`, `complaint`, `invalid`), timestamp.
- `thrive.email_campaign_recipients` → per-recipient queue/delivery status, idempotency key, timestamps.
- `thrive.email_tracking_events` → opens, clicks, unsubscribes, bounces linked to recipient & campaign.

---

## 19. MVP / Phase 2 / Future Scope

- **MVP:** Campaign CRUD & lifecycle, CRM segmentation (RBAC-scoped), mandatory Consent/Unsubscribe/Suppression engine, Prompt 11 template snapshot + test send, Approval workflow, Pluggable Delivery Adapter (disabled if no approved bulk provider is configured), Queue & Delivery status model, CRM Lead attribution, Basic Analytics, Manual follow-up lists.
- **Phase 2:** Automated nurture/drip workflows, provider webhook ingestion for `Delivered`/bounce/complaint, campaign comparison reports, advanced multi-touch attribution.
- **Future:** Behaviour-triggered journeys and paid ESP scaling (with Admin approval).

---

## 20. Risks and Limitations
- **No Free Unlimited Bulk Delivery:** Without an approved SMTP/ESP, bulk sending must remain disabled in v1.
- **Deliverability & Domain Reputation:** Sending bulk mail without proper SPF/DKIM/DMARC hurts KVJ Analytics' primary domain; consider a dedicated sending subdomain when a provider is configured.
- **Open/Click Inflation:** Apple/Gmail privacy proxies make open rates approximate.

---

## 21. Dependencies
- **Prompts 05, 06, 07, 08:** RBAC, Contacts, Leads/Attribution, Marketing Approvals.
- **Prompts 09 & 10:** Test-send via personal OAuth (50/day cap) & reply logging.
- **Prompt 11:** Published HTML email templates & compliance footer.

---

## 22. Acceptance Criteria
1. **AC-CMP-01:** Unsubscribed or globally suppressed contacts are excluded immediately before sending and cannot be re-included by changing segment filters.
2. **AC-CMP-02:** Every promotional email includes a working signed unsubscribe link that updates `email_suppression_list` without exposing direct DB access.
3. **AC-CMP-03:** Bulk campaigns cannot use personal Prompt 09 Gmail/Outlook OAuth accounts and remain disabled if no approved bulk delivery provider is configured.
4. **AC-CMP-04:** Editing a campaign's email content does not alter the original shared template in Prompt 11.
5. **AC-CMP-05:** Campaigns cannot be sent twice; `Accepted by Provider` is never falsely reported as `Delivered` without provider confirmation.

---

## 23. Unresolved Decisions
1. **Bulk Delivery Provider Choice:** Does KVJ Analytics already have an approved SMTP relay, or should an ESP free tier (e.g., Brevo/Resend) be evaluated later under explicit owner approval?
2. **Initial Consent Posture:** For existing contacts imported/created in CRM, confirm whether marketing campaigns will strictly target only contacts with `Consented` status (recommended for DPDP/GDPR safety).
3. **Frequency Cap Default:** Confirm default max marketing emails per recipient per 7-day window (e.g., `2`).

# THRIVE — Landing Page Publishing & Lead Capture

**Document Status:** Planning Stage 15 (Prompt 15)  
**Product:** THRIVE by KVJ Analytics  
**Module:** Landing Page Publishing & Lead Capture (`thrive` schema)  
**Primary References:**  
- [05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md)  
- [06-organisation-department-contact-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/06-organisation-department-contact-management.md)  
- [07-crm-lead-generation.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/07-crm-lead-generation.md)  
- [08-marketing-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/08-marketing-management.md)  
- [12-email-campaign-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/12-email-campaign-management.md)  
- [13-poster-creative-studio.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/13-poster-creative-studio.md)  
- [14-custom-html-landing-page-builder.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/14-custom-html-landing-page-builder.md)

---

## 1. Business Objective

Enable KVJ Analytics to **publish** landing pages authored in Prompt 14, share public URLs across marketing channels, securely capture visitor enquiries, validate and protect submissions against spam, and convert genuine enquiries into attributed **THRIVE CRM Leads** (Prompt 07) for **Training BD** and **Project BD** conversion.

---

## 2. Publishing Architecture

- **Explicit Publish / Unpublish Control:** Draft edits in Prompt 14 never alter the live page. Authorised users (`Marketing` / `Super Admin`) explicitly trigger **Publish**, which locks an immutable `landing_page_versions` snapshot as `published_version_id` and logs an entry in `landing_page_publish_history`.
- **Unpublish:** Immediately removes public access (`404` / `410` or unpublished notice) while preserving the Draft and submission history.
- **Prompt 14 Boundary:** Prompt 14 handles authoring, templates, SEO metadata, and sandboxed preview; Prompt 15 handles public URL routing, publishing state, public forms, spam protection, and Lead capture.

---

## 3. Public URL Strategy

- **Human-Readable Slugs:** Each page receives a unique URL slug (e.g., `/p/corporate-power-bi-training`), validated for availability and reserved-word collisions.
- **Preview vs. Public Separation:** Authenticated internal previews use a separate preview path/sandbox (`Prompt 14`), never the public URL.
- **Slug Change Handling:** Changing a published page's slug optionally records a `301` redirect from the old slug to the new slug so shared campaign links do not break.
- **Domains:** Default hosting subdomain/URL in MVP; custom domain mapping (`thrive.landing_page_domains`) deferred to Phase 2.

---

## 4. Hosting Approach (Zero-Cost Assessment)

- **Recommended MVP Approach:** Serve published pages via existing **Next.js hosting**—ideally on an **isolated public origin/subdomain** (e.g., `pages.kvjanalytics...`) or an origin-isolated public route with **strict Content Security Policy (CSP)**, **no THRIVE auth cookies**, and **zero Supabase keys** in the rendered HTML.
- **Rendering & Caching:** Dynamic/ISR rendering of the published `landing_page_versions` snapshot with HTTP cache headers (invalidated on Publish/Unpublish) and public-only `thrive-assets` URLs.
- **Hosting Limits Caveat:** Existing free/standard hosting does **not** guarantee unlimited public traffic or bandwidth. High-traffic paid ad spikes (future phase) would require verifying hosting bandwidth/function invocation limits or upgrading with owner approval.

---

## 5. Form Builder Requirements

Authorised page owners can configure enquiry forms embedded in landing pages:
- **Supported Fields:** `Full Name`, `Email`, `Mobile Number`, `Organisation`, `Designation`, `City`, `State`, `Course or Service Interested In`, `Message`, `Custom Fields`, and `Consent Checkbox(es)`.
- **Configuration:** Per-field required/optional flags, format validation, mobile-responsive layout, custom Submit button text, custom Success/Error messages, optional Thank-You page redirect URL, and confirmation display.
- **Data Minimisation:** Collect only commercial enquiry fields needed for qualification.

---

## 6. Lead Creation Workflow

All public forms submit exclusively to a **secure server-side endpoint** (`POST /api/public/forms/[slug]`)—never directly to PostgreSQL:
1. Validate payload (Zod), spam checks, and rate limits.
2. Persist raw `landing_page_submissions` record (with submission status & audit metadata).
3. Run **Prompt 06/07 Duplicate Check**:
   - If an **exact Contact match** exists (verified/trusted email), link the new Lead to that Contact (without overwriting trusted Contact fields—see Section 7).
   - If **no exact match** exists, create the **Lead** first with `needs_master_linking = true` (do **not** auto-create permanent Organisations/Contacts from uncertain or unverified matches).
4. Preserve immutable **Original Lead Source** (`Landing Page`), record **Latest Lead Source**, and link `landing_page_id`, `form_id`, and `campaign_id`.

---

## 7. Existing-Contact Update Verification

- **Strict Overwrite Protection:** If a visitor submits an email/phone matching an existing Contact with different details (e.g., new phone/organisation), an unverified submission **must never** overwrite trusted Contact fields.
- **Verification Strategy:**
  - **Phase 2:** Send an **email OTP verification** via an approved, configured delivery mechanism before applying updates.
  - **MVP Fallback (When OTP Unavailable):** Retain the submitted details on the **new Lead / pending verification record** for human BD review.
- **Privacy Guarantee:** Public HTTP responses must **never** reveal whether an email or Contact already exists in THRIVE CRM (always return a generic confirmation message).

---

## 8. Lead Assignment

Following **Prompt 07**:
- New inbound leads enter the shared **Unassigned Queue** by default (unless an Admin-configured division router assigns a queue).
- **Division Classification:** Form/page metadata tags the expected division (`Training BD` or `Project BD`) so Marketing/Super Admin can route leads quickly.
- **Audit & Isolation:** Manual routing by Marketing/Super Admin logs `lead_assignment_history`; Training BD and Project BD isolation is preserved; personal ownership is never auto-assigned from unverified public input.

---

## 9. Campaign Attribution

Integrates with **Prompts 07, 08, and 12**:
- Captures `landing_page_id`, `form_id`, `campaign_id`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, HTTP `Referer` (where present), `first_touch_source` (immutable), `latest_touch_source`, and `submitted_at`.
- **Honest Limitation:** Browser privacy blockers or stripped URLs may omit UTMs/referrers; THRIVE records available evidence without fabricating attribution.

---

## 10. Spam Protection (Zero-Cost MVP)

- **Layered Defences:**
  1. Server-side Zod schema & payload size limits (e.g., max 50 KB).
  2. IP + slug rate limiting (storing hashed IPs with short TTL for privacy).
  3. Hidden **honeypot** field + **minimum submission time** check (rejects instant bot posts).
  4. Duplicate submission throttling (e.g., same email + form within 5 minutes).
  5. Email/mobile format validation & HTML-escaping of text inputs.
- **No Paid CAPTCHA in MVP:** Avoids paid/privacy-invasive CAPTCHA services initially; can be added later only if abuse warrants and owner approves.
- **Error Opacity:** Public responses never expose stack traces, DB errors, or CRM internals.

---

## 11. Consent and Privacy

- **Separated Consent:** Purpose-specific enquiry consent (*"I agree to be contacted regarding this enquiry"*) is **separate** from optional promotional email consent (*"Subscribe to training updates & newsletters"*).
- **Prompt 12 Alignment:** Submitting an enquiry **never** automatically marks a contact `Consented` for bulk marketing campaigns.
- **Audit & Legal Note:** Records consent text version, timestamp, source URL, and withdrawal path. KVJ Analytics must validate **India DPDP Act 2023** and applicable international privacy notices with legal counsel prior to launch.

---

## 12. Submission Management

An internal RBAC-scoped **Submissions View** displays:
- Counts & filters for `Total`, `Valid`, `Spam/Rejected`, `Duplicate`, `Verified`, `Leads Created`, `Pending Master Linking`, `Assigned`, and `Converted`.
- Submission detail drawer (strictly separate from private employee mailboxes).

---

## 13. Notifications

Zero-cost alerts (in-app + optional free Telegram Bot):
- New enquiry received (to Marketing / Unassigned Queue)
- Lead assigned to BD executive
- Pending verification / master linking alert
- Repeated spam/abuse spike alert to Super Admin

---

## 14. Database Conceptual Model

All entities belong exclusively to the **`thrive` schema** in the independent Central Database (no `UCT`, no `public`, no SQL/DDL here):
- `thrive.landing_page_forms` → `id`, `landing_page_id`, `name`, `submit_button_text`, `success_message`, `redirect_url`, `default_division`, `is_active`.
- `thrive.landing_page_form_fields` → `form_id`, `field_key`, `label`, `field_type`, `is_required`, `crm_target_field`, `sort_order`.
- `thrive.landing_page_submissions` → `id`, `landing_page_id`, `form_id`, `raw_payload_json`, `validation_status` (`valid`/`spam`/`duplicate`/`pending_verification`), `consent_enquiry`, `consent_marketing`, `utm_json`, `ip_hash`, `created_lead_id`, `submitted_at`.
- `thrive.landing_page_submission_events` → lifecycle/verification/spam events per submission.
- `thrive.landing_page_publish_history` → `landing_page_id`, `version_id`, `action` (`publish`/`unpublish`), `actor_id`, `slug_at_publish`, `created_at`.
- `thrive.landing_page_domains` *(Phase 2)* → custom domain verification & SSL mapping.

---

## 15. Security and RBAC

- **Public Endpoint Isolation:** Public routes use minimal server-side insertion logic—never exposing `service_role` keys or unrestricted DB access to visitors, and never allowing published page JS to access THRIVE auth tokens or internal APIs.
- **RBAC (Prompt 05):**
  - `Marketing` & `Super Admin`: Configure forms, publish/unpublish pages, manage URLs, view/route submissions.
  - `Training BD` & `Project BD`: View submissions/leads routed to their own division only.
  - `CEO / Management`: Company-wide submission & conversion reporting.
  - `Public Visitors`: Zero access to internal submission screens.

---

## 16. Analytics

- **Engagement Metrics (Separated from Revenue):** Page Views *(server-counted or privacy-safe counter)*, Form Views, Total Submissions, Valid Submissions, Submission Conversion Rate (`Valid Submissions / Page Views`).
- **Business Outcomes:** Campaign-wise & Page-wise Leads, Qualified Leads, Opportunities Created, Expected & Actual `Closed Won` Revenue, and CPL *(only when actual campaign spend > 0)*. Never fabricate visitor counts or revenue.

---

## 17. MVP / Phase 2 / Future Scope

- **MVP:** Public slug URL publishing & unpublishing, Draft/Live separation, secure `POST /api/public/forms/[slug]`, configurable form fields, Zod validation, honeypot/rate-limit/time-check spam protection, Prompt 07 Lead creation + duplicate check, UTM attribution, Unassigned Queue routing, separate enquiry/marketing consent, Submission Management view, basic analytics, RBAC & audit logs.
- **Phase 2:** Existing-contact email OTP verification, custom domain management, drag-and-drop form builder enhancements, multi-touch attribution, and advanced alerts.
- **Future:** A/B page testing, conversion optimisation, and automated nurturing journeys.

---

## 18. Dependencies
- **Prompt 05 (RBAC)**, **Prompt 06/07 (CRM & Leads)**, **Prompt 08 (Marketing)**, **Prompt 12 (Consent & Bulk Email)**, **Prompt 13 (`thrive-assets`)**, **Prompt 14 (Landing Page Authoring & Versions)**.

---

## 19. Risks and Limitations
- **Spam / Bot Floods:** Mitigated by rate limiting, honeypot, min-time check, and temporary IP-hash blocking.
- **Identity Spoofing on Existing Contacts:** Mitigated by blocking unverified overwrites and hiding CRM existence in public responses.
- **Hosting Traffic Spikes:** Free/existing hosting has bandwidth/compute caps; monitor usage before paid ad campaigns.
- **Public Asset Exposure:** Only explicitly published page assets are served publicly.

---

## 20. Acceptance Criteria
1. **AC-LPP-01:** Authorised user can publish a page to a unique slug URL and unpublish it without deleting the draft.
2. **AC-LPP-02:** Draft edits do not affect the live published page.
3. **AC-LPP-03:** Public form submits via server-side endpoint (`POST /api/public/forms/[slug]`) with zero DB keys on client.
4. **AC-LPP-04:** Valid submissions create Prompt 07 Leads with immutable `Original Lead Source` and UTM attribution.
5. **AC-LPP-05:** Exact duplicate checks link known Contacts without overwriting trusted Contact details from unverified submissions.
6. **AC-LPP-06:** Submitting an enquiry never auto-grants promotional email marketing consent.
7. **AC-LPP-07:** Honeypot, rate limiting, and validation block automated spam without leaking internal errors or CRM existence.
8. **AC-LPP-08:** RBAC blocks unauthorised users/divisions from viewing private submissions.
9. **AC-LPP-09:** MVP operates with zero paid landing-page or form SaaS subscriptions.

---

## 21. Unresolved Decisions
1. **Public Serving URL:** Confirm whether published pages will live on a separate subdomain (e.g., `pages.kvjanalytics.com` — best for cookie/origin isolation) or a path prefix on the main hosting domain.
2. **Slug Redirect Behaviour:** Confirm whether changing a published slug should automatically create a `301` redirect from the old slug.
3. **IP Retention Window:** Confirm short retention window (e.g., 24 hours vs. 7 days) for hashed IP rate-limit/abuse logs under DPDP privacy principles.

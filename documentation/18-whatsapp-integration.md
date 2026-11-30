# THRIVE — WhatsApp Free Sharing & Future API Architecture

**Document Status:** Planning Stage 18 (Prompt 18)  
**Product:** THRIVE by KVJ Analytics  
**Module:** WhatsApp Communication & Future Cloud API Readiness (`thrive` schema)  
**Primary References:**  
- [03-technical-architecture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/03-technical-architecture.md)  
- [05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md)  
- [06-organisation-department-contact-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/06-organisation-department-contact-management.md)  
- [07-crm-lead-generation.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/07-crm-lead-generation.md)  
- [08-marketing-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/08-marketing-management.md)  
- [15-landing-page-publishing-lead-capture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/15-landing-page-publishing-lead-capture.md)  
- [16-telegram-bot-integration.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/16-telegram-bot-integration.md)  
- [17-telegram-mini-app.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/17-telegram-mini-app.md)

---

## 1. Executive Summary

This document defines THRIVE's **WhatsApp communication strategy** across two strictly separated stages:
- **Stage A (MVP — ₹0 Additional Cost):** Official, free **WhatsApp Click-to-Chat (`https://wa.me/`)** and sharing links with prefilled, user-editable templates, campaign/landing-page sharing, WhatsApp-specific consent tracking, and honest user-confirmed CRM activity logging.
- **Stage B (Future — Official API Only, Owner-Approved):** A provider-neutral integration boundary for the official **Meta WhatsApp Business Platform (Cloud API)**, remaining disabled until business verification, pricing approval, and explicit owner authorisation.

---

## 2. Business Objective

Enable KVJ Analytics' Sales, Training BD, Project BD, and Marketing teams to respond rapidly to enquiries and follow up with colleges, institutions, corporates, and individual prospects via WhatsApp—at **₹0 additional operating cost** in MVP—while protecting consent, privacy, and brand consistency.

---

## 3. MVP and Future Integration Strategy

| Dimension | Stage A — MVP (Free Sharing) | Stage B — Future (Official Cloud API) |
| :--- | :--- | :--- |
| **Mechanism** | Official `https://wa.me/<number>?text=...` click-to-chat links | Official Meta WhatsApp Business Platform / Cloud API |
| **Sending** | User reviews & manually sends in WhatsApp App / Web | Server-side automated API dispatch (template/session rules) |
| **Status Tracking** | `Link Opened` / `User-Confirmed Sent` only | Webhook-confirmed `Sent`, `Delivered`, `Read`, `Failed` |
| **Cost** | **₹0** | Per-conversation / Meta pricing (requires owner approval) |
| **Prohibited** | Unofficial WhatsApp Web automation, scraping, personal-account bots | Unofficial APIs or personal-account bulk blasts |

---

## 4. Free Click-to-Chat Architecture (MVP)

1. **Link Construction:** `https://wa.me/<digits_only_with_country_code>?text=<encodeURIComponent(message)>` (e.g., `9198XXXXXXXX` for India `+91` default when local 10-digit number is validated, stripped of `+`, spaces, and dashes).
2. **User Confirmation & Handoff:** THRIVE opens a preview modal where the user reviews/edits the prefilled text and confirms opening WhatsApp (handing off to native WhatsApp mobile app or WhatsApp Web in a new tab with `noopener,noreferrer`).
3. **Fallback:** If the Contact/Lead has no valid phone/WhatsApp number, the WhatsApp button is disabled with a clear prompt (`"Add a valid mobile/WhatsApp number to use Click-to-Chat"`).
4. **Honesty Guarantee:** Opening `wa.me` **never** claims the message was sent, delivered, or read.

---

## 5. CRM Contact and Lead Integration

Available from **Organisation, Department, Contact, Lead, Opportunity, Campaign, and Landing-Page Submission** views (subject to Prompt 05 RBAC & `Own Only` / division isolation):
- Uses the authorised CRM Contact's `whatsapp_number` (falling back to `mobile_number` if valid).
- Never exposes phone numbers to unauthorised users or overwrites trusted Contact numbers from unverified sources.
- After returning from WhatsApp, an optional lightweight prompt lets the user record *"Did you send the message?"* with an outcome note.

---

## 6. Message Templates

Lightweight reusable templates across 12 KVJ Analytics categories (`Initial Introduction`, `Training Enquiry Response`, `College/Institutional Proposal Intro`, `Corporate Training Enquiry`, `Analytics & BI Services`, `Excel Automation`, `Software & Tech Consulting`, `Follow-up`, `Meeting Confirmation`, `Landing-Page Response`, `Campaign Info`, `General Business`):
- Supports approved CRM merge fields (`{{contact.name}}`, `{{organisation.name}}`, `{{sender.name}}`) with safe fallbacks and character-length guidance (e.g., warning above 1,000 chars for clean URL encoding).
- Stored cleanly in `thrive` (reusing THRIVE's lightweight template pattern, **not** to be confused with Meta-approved WABA templates).
- Governed by Prompt 05 RBAC (`Personal` vs. `Team` vs. `Organisation-Wide`).

---

## 7. Marketing and Campaign Sharing

- Share **only published public landing-page URLs** (Prompt 15) with campaign UTM parameters (`utm_source=whatsapp&utm_medium=direct_share&utm_campaign=...`), approved programme summaries, and approved creative links.
- Never share internal THRIVE URLs or private CRM links.
- Manual 1:1 sharing is never represented as automated bulk WhatsApp marketing.

---

## 8. Consent, Privacy and Compliance

- **Separate WhatsApp Consent:** Presence in CRM or email consent **never** implies WhatsApp marketing consent. Store `whatsapp_consent_status` (`Consented`, `Unknown`, `Withdrawn`), `consent_source`, `consent_timestamp`, and `consent_purpose` separately from email consent.
- **No Chat Scraping/Storage:** MVP **never** accesses or stores users' private WhatsApp chat histories.
- **No False Receipts:** Never claim delivery or read receipts without official Stage B API webhooks.
- **Legal Validation:** KVJ Analytics must validate India's **DPDP Act 2023** and messaging consent rules with legal counsel before promotional outreach.

---

## 9. WhatsApp Activity Logging

Reuses THRIVE's core CRM Activity model (no duplicate activity tables):
- **Activity Types:** `WhatsApp Link Opened`, `WhatsApp Share Initiated`, `User-Confirmed WhatsApp Message Sent`, `WhatsApp Follow-up Recorded`.
- **Fields:** `user_id`, `contact_id` / `lead_id` / `opportunity_id`, `timestamp`, `template_id` *(optional)*, `campaign_id` *(optional)*, `outcome_note` *(optional)*.
- User-confirmed sends are explicitly labelled `User-Reported` (distinct from `Provider-Confirmed`).

---

## 10. Future WhatsApp Business Platform Architecture (Stage B)

Disabled in v1; architected behind a **provider-neutral messaging adapter**:
- **Prerequisites:** Meta Business Portfolio, Business Verification, WhatsApp Business Account (WABA), dedicated business phone number, Cloud API token (stored server-side encrypted), and Meta-approved message templates.
- **Governance:** Explicit owner approval before activation, strict customer opt-in + suppression enforcement, 24-hour customer service window compliance, idempotency keys, per-recipient/campaign rate limits, HMAC-SHA256 webhook signature verification (`X-Hub-Signature-256`), and an Admin kill switch.
- **Prohibition:** Personal employee WhatsApp accounts must never be used for automated bulk messaging.

---

## 11. Mini App Integration

Inside the **Prompt 17 Telegram Mini App**, authorised users can tap `WhatsApp` on a Lead/Contact to preview a prefilled message (using the exact same server/shared template formatter) and, upon confirmation, open `wa.me` via `Telegram.WebApp.openLink()`, respecting RBAC and logging `WhatsApp Link Opened` via the BFF.

---

## 12. Database Conceptual Requirements

All entities belong exclusively to the **`thrive` schema** in the independent Central Database (no `UCT`, no `public`, no SQL/DDL here):
- Reuse `thrive.activities` (Prompt 23) for WhatsApp activity logging.
- Reuse/extend Contact/Consent pattern (`thrive.whatsapp_consent_records` or consent columns linked to `contacts`).
- `thrive.whatsapp_templates` → `id`, `name`, `category`, `body_text`, `visibility_scope`, `owner_id`, `status`.
- *Future-Only (Stage B):* `thrive.whatsapp_api_messages` & `thrive.whatsapp_webhook_events` (uncreated/unused in MVP).

---

## 13. Security and Reliability

- Strict E.164 phone normalisation & validation before link generation.
- Safe `encodeURIComponent` URL encoding and `noopener,noreferrer` external link opening.
- RBAC & division checks before exposing Contact numbers or templates.
- Rate limiting on THRIVE-side link/activity endpoints; immutable audit logging for template changes, consent withdrawals, and future API config.

---

## 14. Zero-Cost Feasibility

- **MVP Cost:** **₹0 additional cost** (official `wa.me` links + existing THRIVE hosting, CRM, Landing Pages, and Central Database).
- **Future Cost:** Stage B Cloud API incurs Meta per-conversation charges and requires explicit owner approval.

---

## 15. MVP / Phase 2 / Future Roadmap

- **MVP:** Official `wa.me` click-to-chat, CRM Contact/Lead/Campaign/Landing-Page sharing, editable prefilled messages, basic reusable templates, WhatsApp-specific consent tracking, user-confirmed CRM activity logging, Telegram Mini App handoff, RBAC & audit controls.
- **Phase 2:** Expanded template library, campaign-level manual sharing analytics, and richer contact communication timeline filtering.
- **Future:** Official Meta WhatsApp Business Platform / Cloud API, approved template dispatch, inbound webhooks, and provider-confirmed delivery/read tracking (owner-approved only).

---

## 16. Dependencies
- **Prompts 03, 05, 06, 07, 08:** Technical architecture, RBAC, Contacts, Leads, Marketing Campaigns.
- **Prompt 15:** Published public landing-page URLs with UTMs.
- **Prompts 16 & 17:** Telegram Mini App handoff.
- **Prompt 23:** Core CRM Activity logging entity.

---

## 17. Risks and Mitigations
- **Invalid/Outdated Numbers:** Mitigated by E.164 validation & clear fallback UI.
- **Link Click vs. Delivery Confusion:** Mitigated by labelling `Link Opened` and `User-Reported Sent` distinctly from provider delivery.
- **Unsolicited Messaging / Consent Risk:** Mitigated by separate WhatsApp consent tracking and no bulk automation in MVP.
- **Future API Costs & Policy Changes:** Mitigated by provider-neutral adapter and mandatory owner approval before Stage B activation.

---

## 18. Acceptance Criteria
1. **AC-WA-01:** Authorised user can open a prefilled, validated `wa.me` link from a Contact/Lead/Campaign with a valid phone number.
2. **AC-WA-02:** Contacts without valid phone numbers show a clear fallback instead of broken links.
3. **AC-WA-03:** Opening `wa.me` never marks a message as delivered or read; user-confirmed sends are labelled `User-Reported`.
4. **AC-WA-04:** WhatsApp consent is tracked separately from email consent; CRM presence does not imply WhatsApp marketing consent.
5. **AC-WA-05:** Campaign sharing uses only published public landing-page URLs with UTM parameters.
6. **AC-WA-06:** RBAC blocks unauthorised users/divisions from accessing restricted Contact numbers.
7. **AC-WA-07:** MVP operates at ₹0 additional cost with zero unofficial WhatsApp Web automation or active Cloud API spend.

---

## 19. Unresolved Decisions
1. **Default Country Code:** Confirm assuming `+91` (India) when a 10-digit mobile number without country code is entered, while supporting full international E.164 numbers.
2. **Post-Click Confirmation Prompt:** Confirm whether THRIVE should automatically show a quick *"Log WhatsApp follow-up?"* modal when the user returns to the tab after clicking `wa.me`.

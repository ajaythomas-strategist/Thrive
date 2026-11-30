# THRIVE — Unified Inbox & Communication History

**Document Status:** Planning Stage 10 (Prompt 10)  
**Product:** THRIVE by KVJ Analytics  
**Module:** Unified Inbox & CRM Communication History (`thrive` schema)  
**Primary References:**  
- [05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md)  
- [06-organisation-department-contact-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/06-organisation-department-contact-management.md)  
- [07-crm-lead-generation.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/07-crm-lead-generation.md)  
- [08-marketing-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/08-marketing-management.md)  
- [09-gmail-outlook-integration.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/09-gmail-outlook-integration.md)

---

## 1. Business Objectives

Provide each authorised THRIVE user with a clean, **Unified Inbox** to read, compose, reply, and organise emails across their connected **Gmail** and **Microsoft Outlook** accounts, paired with a structured **CRM Communication History** across Contacts, Organisations, Leads, and Business Development Opportunities (Training BD & Project BD).

- **Unified User Experience:** One consistent interface for Gmail and Outlook without switching browser tabs.
- **Strict Individual Privacy:** Personal/employee mailboxes remain completely private to the owning user.
- **Zero-Cost Operation:** Built directly on Prompt 09's official OAuth 2.0 integrations and existing Central Database (`thrive` schema).

---

## 2. Unified Inbox Scope

The Unified Inbox displays email accounts connected by the logged-in user via Prompt 09:

- **Supported Views:** `All Accounts` or per-account selector (`Gmail` / `Outlook`), `Inbox`, `Sent`, `Threads / Conversations`, and `Drafts` *(Phase 2 if provider draft sync is deferred)*.
- **Inbox Controls:** Unread indicators, server-side search, date range filter, sender/recipient filters, linked/unlinked CRM status filter, sync status badge, last-synced timestamp, and manual `Refresh / Sync Now` action.
- **Channel Honesty:** Only Gmail and Outlook email accounts are active in the Unified Inbox. **Telegram** and **WhatsApp** remain separate module/future integration dependencies (Prompts 16–17) and are **not** claimed as active inbox channels here.

---

## 3. User-Specific Privacy Architecture

- **Owner-Only Mailbox Access:** Each user sees **only** their own connected mailboxes (`owner_user_id = auth.uid()`). One employee can never view another employee's private inbox or sent folder.
- **No Super Admin / CEO Bypass:** Super Admin and CEO/Management **do not** automatically receive access to private employee mailboxes.
- **Dual Enforcement:** Enforced at both the Next.js BFF API layer and PostgreSQL RLS in `thrive`.
- **No Shared Employee Mailbox:** THRIVE will never aggregate employee personal mailboxes into a company-wide inbox. *(If a dedicated shared alias such as `sales@...` is ever introduced in the future, it must have explicit shared-account ownership, access policy, and audit logging.)*
- **Disconnection Respect:** Disconnecting an account immediately revokes access in the Unified Inbox and purges stored OAuth tokens.

---

## 4. Email Reading and Sending Workflows

Powered by Prompt 09's Gmail API and Microsoft Graph API services:

- **Reading:** View full thread messages, sender/recipient headers, timestamps, and attachment metadata. Mark read/unread and archive/delete *(where provider scope permits)*.
- **Composing & Responding:** `Compose`, `Reply`, `Reply All`, and `Forward` with sender account selector, `To` / `CC` / `BCC` fields (with CRM Contact autocomplete), HTML/rich-text body, and outbound attachments within provider size limits.
- **Drafts:** Local/provider draft saving (Phase 2 for full two-way provider draft sync).
- **Status & Errors:** Clear sending state (`Sending...` → `Sent` / `Failed`) and actionable provider error messages (e.g., quota exceeded or `Needs Reconnection`).
- **Security:** Sending executes server-side using encrypted user tokens; raw passwords and OAuth tokens are never exposed to the client.

---

## 5. Thread and Conversation Model

To present Gmail and Outlook consistently without losing provider fidelity:

- **Provider-Neutral Thread Model:** THRIVE maps both Gmail `threadId` and Microsoft Graph `conversationId` into a unified `thrive_thread_view` structure, while retaining `provider`, `provider_thread_id`, and `provider_message_id` for accurate replies and threading.
- **Display:** Chronological message stack inside each thread with collapsible older messages, sender/recipient pills, timestamps, attachment badges, inline reply context, and thread-level search.

---

## 6. CRM Communication Linking

Integrating with Prompts 06 (Contacts/Orgs), 07 (Leads), and 20–22 (Opportunities / Training BD / Project BD):

- **Approved Auto-Logging Rule (from Prompt 09):**
  - Emails **sent through THRIVE** automatically link to matching known CRM `Contacts` (and their active `Leads`/`Opportunities` where unambiguous) **by default**.
  - Users can **disable auto-linking** at their user-profile level or **override** it via a toggle on any individual email before sending.
- **Inbox Privacy Guardrail:** Incoming inbox messages are **never** automatically copied into CRM history unless the user explicitly links them (`Link to CRM`) or enables opt-in matching strictly against known CRM Contact emails.
- **Uncertain Matches:** If an email matches multiple contacts/opportunities or an unknown address, THRIVE prompts the user for **manual review and linking**—never creating duplicate Contacts or Organisations automatically.
- **Manual Unlinking & Multi-Linking:** Users can manually link a thread/message to one or more CRM records (`Contact`, `Organisation`, `Lead`, `Opportunity`) or unlink an incorrect association.

---

## 7. Private Mailbox vs. Shared CRM History Rules

THRIVE enforces a strict three-tier data boundary:

| Tier | Description | Who Can View | What Is Stored |
| :--- | :--- | :--- | :--- |
| **1. Private Mailbox Content** | Unlinked personal/work emails in user's Inbox/Sent | **Owner only** (`owner_user_id = auth.uid()`) | Metadata + snippet in sync cache; full body fetched on-demand. |
| **2. Authorised CRM Communication History** | Emails sent via THRIVE (with auto-log) or explicitly linked to a CRM record | Users authorised to view that CRM record (per Prompt 05 RBAC) | `subject`, `from`, `to/cc`, `sent_at`, `direction` (`inbound`/`outbound`), `provider_message_id`, `provider_thread_id`, `logged_body` (or summary), `attachment_metadata`. |
| **3. Shared Business Records** | Contacts, Organisations, Leads, Opportunities | Authorised owners/division/CEO per Prompt 05 | Master CRM & BD records. |

> **Leakage Prevention:** Linking a single email or thread to a Lead exposes **only** that linked communication record to authorised CRM viewers—never granting access to the sender's other private mailbox threads.

---

## 8. Search and Filtering

- **Server-Side Scoped Search:** Searches across the user's connected mailbox metadata (private scope) and CRM-linked communications (RBAC-scoped).
- **Supported Filters:** Connected Account, Date Range, Sender, Recipient, Subject, Contact, Organisation, Lead, Opportunity, Message Direction (`Inbound` / `Outbound`), and CRM Link Status (`Linked` / `Unlinked`).
- **Privacy Guarantee:** Search queries strictly filter by `owner_user_id` for mailbox results and Prompt 05 visibility rules for CRM results, ensuring zero cross-user data leakage.

---

## 9. Communication Timeline

Every `Contact`, `Organisation`, `Lead`, and `Opportunity` profile displays a consolidated, chronological **Communication Timeline**:
- **Active Channels (v1):** Emails sent through THRIVE, emails manually linked by the user, approved CRM-linked inbox emails, and manual communication notes/call logs.
- **Future Channel Placeholders:** Structured slots for future **Telegram** (Prompt 16) and **WhatsApp** (Prompt 17) interactions, clearly labelled as separate module integrations.
- **Metadata:** Each timeline item displays channel icon, direction, timestamp, actor/sender, subject/summary, and CRM link badge.

---

## 10. Synchronisation and Performance

Following Prompt 09's quota-conscious strategy:
- **Initial Sync Window:** Recent 14–30 days of metadata (capped at e.g. 100–200 messages per account) on first connect.
- **Manual Refresh & Incremental Sync:** User-triggered `Sync Now` (throttled, e.g. 1/min) + low-frequency background delta sync (`historyId` / Graph `delta`) in Phase 2.
- **Large Mailbox Handling:** Strict server-side pagination (25/50 threads per page), deduplication on `(account_id, provider_message_id)`, `429` exponential backoff, and no aggressive polling.

---

## 11. Notifications

- **Critical Alerts (Always On):** Failed email send, failed synchronisation, expired OAuth token / `Needs Reconnection`.
- **Optional Alerts (User-Configurable):** New email from a known CRM Contact (where incremental sync is active) and unlinked business communications awaiting review.
- **Deduplication:** Suppress repeated identical sync-error alerts; show a single persistent reconnection banner until resolved.

---

## 12. Attachment Security

- **Provider-Hosted Default:** THRIVE **does not** copy all mailbox attachments into Supabase Storage (protecting zero-cost storage quotas).
- **Metadata & On-Demand Proxy:** Store only attachment metadata (`filename`, `mime_type`, `size_bytes`, `provider_attachment_id`). Downloads stream on-demand through an authenticated BFF endpoint verifying mailbox ownership or CRM record permission.
- **Safety Controls:** Enforce max attachment size limits on outbound sends, block dangerous executable extensions, and log downloads of CRM-linked attachments in `audit_logs`. *(Automated malware scanning SaaS is deferred as potentially chargeable; rely on Gmail/Outlook built-in scanning plus extension/size controls.)*

---

## 13. Permissions and Audit

Following Prompt 05 RBAC & Prompt 09 privacy:
- **Own Inbox & Send Email:** Owning user only (Super Admin/CEO barred from private inboxes).
- **Link / Unlink CRM Communication:** Owning user or authorised editor of the CRM record (only for emails they own or that are already CRM-logged).
- **View CRM Communication History:** Users with `View` permission on the parent Contact/Lead/Opportunity.
- **Export Communication Metadata:** Authorised reporting roles (`Super Admin`, `CEO`, permitted managers)—metadata only, never private mailboxes.
- **Audit Events (`thrive.audit_logs`):** Email sent through THRIVE, CRM link/unlink actions, metadata exports, account connect/disconnect, and protected CRM communication access—**never** logging OAuth tokens or full private email bodies in audit logs.

---

## 14. Conceptual Entity Relationships

All entities live strictly in the **`thrive` schema** of the independent Central Database (no `UCT`, no `public`, no SQL/DDL here):
- `thrive.email_accounts` (from Prompt 09) → `thrive.email_messages` (owner-only RLS, stores metadata + snippet + `provider_thread_id`).
- `thrive.email_crm_links` → bridges `email_messages` (plus optional `logged_body` snapshot when CRM-logged) to `contacts`, `organisations`, `leads`, and `opportunities`.
- `thrive.user_email_preferences` → stores `auto_link_sent_to_crm` (default `true`), signature, and notification toggles.

---

## 15. MVP / Phase 2 / Future Classification

- **MVP:** Unified Inbox view (Inbox/Sent for connected Gmail & Outlook), Read & Compose/Reply/Forward, Account Selector, Auto-link Sent-from-THRIVE emails (with user/per-email override), Manual Link/Unlink to CRM, CRM Communication Timeline, Server-side Search & Pagination, Sync Status & Reconnect Banners.
- **Phase 2:** Scheduled background incremental sync, two-way Drafts sync, inbound attachment on-demand download, opt-in auto-matching for known CRM contacts, and advanced multi-filter presets.
- **Future Enhancement:** Explicit shared team mailbox (with dedicated ownership/audit), Telegram/WhatsApp unified timeline entries, and paid storage/scanning upgrades only if approved.

---

## 16. Dependencies
- **Prompt 05 (Auth & RBAC):** Mailbox privacy and CRM record visibility.
- **Prompts 06 & 07 (CRM & Leads):** Contact/Organisation/Lead matching and timelines.
- **Prompt 08 (Marketing) & Prompt 12 (Email Campaigns):** Campaign email tracking.
- **Prompt 09 (Gmail & Outlook Integration):** OAuth, token encryption, sending, and sync APIs.
- **Prompts 20–22 (Opportunities, Training BD, Project BD):** Opportunity communication timelines.

---

## 17. Zero-Cost Feasibility
Feasible at **$0 additional cost** using existing Gmail/Outlook APIs, existing Next.js BFF, and minimal metadata storage in the Central Database's `thrive` schema—avoiding bulk attachment storage and expensive background polling.

---

## 18. Open Decisions
1. **Logged Body Storage:** When an email is linked to CRM Communication History, should THRIVE store a snapshot of the plain-text/sanitised HTML body in `email_crm_links` (for fast CRM timeline loading even if the employee later leaves) or only a short summary/snippet?
2. **Thread-Level vs. Message-Level Linking:** Confirm whether linking an email to a Lead/Opportunity should link the entire thread (`provider_thread_id`) or only the selected message(s) by default.
3. **Outbound Attachment Limit:** Confirm the default max outbound attachment size in THRIVE (e.g., 10 MB) to stay safely under both Gmail and Outlook API limits.

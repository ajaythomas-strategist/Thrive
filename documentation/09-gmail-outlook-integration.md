# THRIVE — Gmail & Outlook Integration

**Document Status:** Planning Stage 09 (Prompt 09)  
**Product:** THRIVE by KVJ Analytics  
**Module:** Email Integration — Gmail & Microsoft Outlook (`thrive` schema)  
**Primary References:**  
- [01-product-vision.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/01-product-vision.md)  
- [02-complete-business-requirements.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/02-complete-business-requirements.md)  
- [03-technical-architecture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/03-technical-architecture.md)  
- [04-central-database-architecture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/04-central-database-architecture.md)  
- [05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md)  
- [06-organisation-department-contact-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/06-organisation-department-contact-management.md)  
- [07-crm-lead-generation.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/07-crm-lead-generation.md)  
- [08-marketing-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/08-marketing-management.md)

---

## 1. Business Objectives

Enable authorised THRIVE users to connect their **own individual business email accounts** (**Gmail / Google Workspace** and **Microsoft Outlook / Microsoft 365**) using official OAuth 2.0 flows so they can send, reply, and selectively log commercial correspondence directly within THRIVE's CRM, Lead, and Business Development workflows.

- **Per-User Mailbox Model:** Each employee connects their own email account. THRIVE does **not** use a single shared company mailbox as its default architecture.
- **Strict Privacy:** Personal/private mailboxes remain strictly private to the owning user, even from Super Admins and CEO/Management.

---

## 2. Gmail Integration Requirements

Using the official **Google Gmail API (v1)** over OAuth 2.0:

- **Capabilities:**
  - Send email (new messages, replies, forwards) with sender identity matching the connected account.
  - Read permitted inbox and sent messages/metadata (`Message-ID`, `Thread-ID`, `From`, `To`, `Cc`, `Subject`, `Date`, `Snippet`).
  - Search and filter messages via Gmail query parameters or synced metadata.
  - Handle attachments (outbound attachments within provider limits in MVP; inbound attachment download on-demand via API in Phase 2 to save storage).
  - Drafts support (optional/Phase 2).
  - Quota handling respecting Gmail API per-user and per-project unit limits.
- **Minimum Required OAuth Scopes:**
  - *Identity:* `openid`, `email`, `profile` (to verify connected email address).
  - *Send-only:* `https://www.googleapis.com/auth/gmail.send`
  - *Read (Inbox/Sent & Thread Sync):* `https://www.googleapis.com/auth/gmail.readonly` (or `gmail.modify` only if marking read/labels is required in Phase 2).
  - Never request broad `https://mail.google.com/` full-access scope unless strictly justified.

---

## 3. Microsoft Outlook Integration Requirements

Using the official **Microsoft Graph API (v1.0)** over Microsoft OAuth 2.0 (Entra ID):

- **Capabilities:**
  - Send email (`POST /me/sendMail`), reply (`POST /me/messages/{id}/reply`), and forward (`POST /me/messages/{id}/forward`).
  - Read permitted Inbox and Sent Items messages, `conversationId` (threads), headers, and metadata.
  - Search and filter messages (`$search`, `$filter`).
  - Attachments (outbound in MVP; on-demand inbound fetch in Phase 2).
  - Drafts (optional/Phase 2).
  - Quota handling respecting Microsoft Graph throttling (`429` + `Retry-After`).
- **Delegated Permissions Only (MVP):**
  - Use **Delegated Permissions** (`User.Read`, `Mail.Send`, `Mail.Read`, `offline_access`) so THRIVE only ever acts on behalf of the signed-in user who granted consent.
  - **Prohibited in v1:** Application-wide permissions (`Mail.Read` application permission) that grant tenant-wide access to all employee mailboxes.

---

## 4. OAuth Workflows and Permissions

1. **Initiate Connection:** User clicks `Connect Gmail` or `Connect Outlook` in their THRIVE Profile/Email Settings.
2. **State & PKCE:** Backend generates a signed, short-lived `state` (tied to `user_id` + CSRF nonce) and PKCE challenge, redirecting to Google/Microsoft OAuth consent screen.
3. **Consent & Callback:** Provider redirects back to THRIVE's server-side callback (`/api/integrations/email/[provider]/callback`). Backend validates `state`, exchanges `code` for `access_token` and `refresh_token`, and verifies the connected email address via `/userinfo` or `/me`.
4. **Account Storage & Status:** Encrypted tokens are stored in `thrive.email_accounts` with status `Connected` and `last_verified_at`.
5. **Multiple Accounts & Default Sender:** Users may connect more than one personal/work account (e.g., 1 Gmail + 1 Outlook, or configurable limit) and designate one as `is_default_sender`.
6. **Disconnect & Revoke:** Clicking `Disconnect` calls the provider's token revocation endpoint (where supported), marks the account `Disconnected`, and **purges** stored access/refresh tokens.
7. **Reconnect:** If tokens expire or are revoked externally, status becomes `Needs Reconnection`, prompting a one-click OAuth re-consent flow.
8. **Prohibited Practices:** Never request or store raw email passwords; never use headless browser automation or unofficial IMAP/SMTP scraping.

---

## 5. Token Security Architecture

Aligned with Prompt 05 ([05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md)):
- **Encryption at Rest:** `access_token` and `refresh_token` are encrypted server-side using **AES-256-GCM** with a server-only master key (`EMAIL_TOKEN_ENCRYPTION_KEY`) stored in hosting environment variables—never in the database or client.
- **Key Rotation:** Support key versioning (`key_version` column) so encryption keys can be rotated without breaking active connections.
- **Zero Frontend Exposure:** OAuth tokens are **never** returned in API responses, SSR props, browser storage, client logs, or CSV exports.
- **Automatic Refresh:** Backend checks `token_expires_at` before API calls and refreshes silently via `refresh_token` when expired; if refresh fails permanently (`invalid_grant`), marks account `Needs Reconnection` and stops retrying.

---

## 6. Mailbox Privacy

- **Strict Ownership:** Every `email_accounts` and private `email_messages` record belongs exclusively to `owner_user_id`.
- **Dual Enforcement:** Both BFF API routes and PostgreSQL RLS (`owner_user_id = auth.uid()`) block any other user—including **Super Admin** and **CEO / Management**—from reading another employee's private mailbox or OAuth tokens.
- **Management Reporting Without Privacy Breach:** CEO/Super Admin dashboards display **aggregate activity counts** (e.g., *"14 CRM emails sent this week"*) and **explicitly CRM-logged correspondence** on Lead/Opportunity timelines—never private inbox contents.

---

## 7. Synchronisation Strategy

To respect free/existing infrastructure and provider quotas without continuous aggressive polling:

- **Initial Connection (MVP):** Fetch only recent metadata (e.g., last **14–30 days** of Inbox/Sent headers, max 100–200 messages) so onboarding is fast and quota-safe.
- **Incremental Sync:**
  - *Gmail:* Use Gmail `history.list(startHistoryId)` to fetch only deltas.
  - *Outlook:* Use MS Graph `/me/mailFolders/{folder}/messages/delta` tokens.
- **Sync Cadence:**
  - **User-Triggered Refresh:** `Sync Now` button in Unified Inbox (rate-limited, e.g., max once per 60 seconds per account).
  - **Scheduled Background Sync:** Low-frequency cron/Edge trigger (e.g., every 10–15 minutes for active accounts) within free-tier compute limits.
- **Message Body Handling:** Store lightweight metadata + short snippet in `thrive` during sync; fetch full body on-demand when the user opens a thread (or when explicitly logged to CRM).
- **Deleted / Inaccessible Messages:** If a provider returns `404` on a previously synced message, mark it `deleted_at_provider` locally rather than failing the entire sync batch.

---

## 8. CRM Integration

Integrated with Prompt 06 (Contacts/Organisations) and Prompt 07 (Leads):
- **Privacy-First CRM Linking:** An employee's entire inbox is **never** automatically dumped into the CRM. Emails appear in CRM Communication History **only** when:
  1. Sent directly from a THRIVE CRM/Lead/Opportunity/Inbox screen.
  2. Manually linked by the owning user (`Link to Lead/Contact`).
  3. Optionally auto-matched by the user's own enabled rule **strictly against known CRM Contact email addresses** (excluding personal/unknown senders).
- **Matching & Deduplication:** Matches `From`/`To`/`Cc` against `thrive.contacts` (`official_email`, `alternative_email`) without creating duplicate Contacts. Uncertain matches prompt the user for manual association.
- **Data Added to CRM History:** `subject`, `sender`, `recipients`, `sent_at`, `thread_id`, `snippet`/body (when logged), linked `contact_id` / `lead_id` / `opportunity_id`.

---

## 9. Unified Inbox Dependencies (For Prompt 10)

This module exposes internal BFF service capabilities for **Prompt 10 (Unified Inbox & Cross-Channel Communication)** without designing Prompt 10's UI:
- `listConnectedAccounts(userId)` — connection status & default sender.
- `listMailboxMessages(userId, accountId, folder, filters, pagination)` — owner-scoped inbox/sent view.
- `getMessageThread(userId, accountId, threadId)` — on-demand full thread fetch.
- `sendEmail(userId, accountId, payload, crmLinks)` — send via Gmail/Graph + auto-log to CRM.
- `linkThreadToCrm(userId, threadId, entityType, entityId)` — explicit CRM association.
- `triggerIncrementalSync(userId, accountId)` — quota-safe manual refresh.

---

## 10. Provider Quotas and Restrictions

- **Not a Bulk ESP:** Gmail and Outlook are personal/business mailbox APIs, **not** unlimited bulk email infrastructure.
- **Known Provider Limits:**
  - *Personal Gmail:* Typically ~100–500 recipients/day (lower for new/unwarmed accounts).
  - *Google Workspace:* Up to ~2,000 messages/day (subject to Google anti-spam & burst limits).
  - *Microsoft 365 / Outlook:* Up to 10,000 recipients/day (max 30 messages/minute burst; consumer Outlook.com is significantly lower, ~300/day).
- **Safeguards:** Enforce configurable per-account daily send caps and pacing delays in THRIVE, display clear quota warnings before Prompt 12 campaigns, and **never** use unofficial SMTP relays or account automation to bypass limits.

---

## 11. Error Handling

| Scenario | System Behaviour | User Experience |
| :--- | :--- | :--- |
| **OAuth Denied / Failed** | Log failure; do not save partial tokens. | Clear message: *"Connection cancelled or denied. Please try again."* |
| **Revoked / `invalid_grant`** | Mark account `Needs Reconnection`; halt background sync & retries. | Banner with one-click `Reconnect` button. |
| **429 Rate Limit / Quota** | Respect `Retry-After` header; pause batch; exponential backoff. | *"Daily/minute email limit reached. Sending paused temporarily."* |
| **Provider 5xx Outage** | Retry up to 3 times with backoff; log error. | Non-blocking warning; queued email remains in `Retry/Draft`. |
| **Attachment Too Large** | Validate size before API call (e.g., max 10–20 MB total). | Inline validation error before send. |

---

## 12. RBAC and Audit

Following Prompt 05:
- **Connect / Disconnect / Send:** Any active THRIVE user (`Super Admin`, `Marketing`, `Sales`, `Training BD`, `Project BD`) for **their own** accounts only. (`CEO / Management` read-only by default unless granted).
- **CRM Communication History:** Visible to users authorised to view the linked `Contact`, `Lead`, or `Opportunity`.
- **Provider App Config (Client ID/Secret):** `Super Admin` only.
- **Audit Events (`thrive.audit_logs`):** Account connected, account disconnected/revoked, email sent via THRIVE, email manually linked to CRM, and any future delegated access grant/view.

---

## 13. Conceptual Entity Relationships

All entities belong exclusively to the **`thrive` schema** in the independent Central Database (no `UCT`, no `public`, no SQL/DDL here):
- `thrive.email_accounts` → `owner_user_id` *(FK → `thrive.users`)*, `provider` (`gmail`/`outlook`), `email_address`, `encrypted_access_token`, `encrypted_refresh_token`, `key_version`, `token_expires_at`, `scopes`, `status`, `is_default_sender`, `sync_cursor` (`historyId`/`deltaLink`), `daily_sent_count`, `last_synced_at`.
- `thrive.email_messages` → `account_id`, `owner_user_id`, `provider_message_id`, `provider_thread_id`, `folder` (`inbox`/`sent`), `subject`, `from_email`, `to_emails`, `snippet`, `sent_at`, `is_crm_logged`.
- `thrive.email_crm_links` → links `email_messages` (or `provider_thread_id`) to `contacts`, `organisations`, `leads`, `opportunities`, and `campaigns`.

---

## 14. MVP / Phase 2 / Future Classification & Zero-Cost Feasibility

- **MVP:** Official Gmail & Outlook OAuth 2.0 connection/disconnection, encrypted token storage & refresh, sending 1:1 emails & replies from THRIVE, basic Inbox/Sent metadata view (recent window + manual refresh), strict owner-only privacy, and explicit CRM timeline linking.
- **Phase 2:** Scheduled background incremental sync, inbound attachment downloads, email drafts sync, multiple accounts per user, and opt-in auto-matching for known CRM contacts.
- **Future Enhancement:** Explicit, audited delegated mailbox access; paid dedicated transactional/bulk ESP (only with explicit Admin approval if volume exceeds Gmail/Outlook limits).
- **Zero-Cost Feasibility:** Fully feasible at **$0 additional cost** using official Google/Microsoft APIs and existing Next.js BFF + Central Database.

---

## 15. External Approval and Configuration Dependencies

Before production launch, the owner/Super Admin must configure:
1. **Google Cloud Console Project:** Enable Gmail API, configure OAuth 2.0 Client ID/Secret, and **complete Google OAuth App Verification** (required for `gmail.readonly`/`gmail.send` sensitive/restricted scopes if connecting external `@gmail.com` accounts; internal Google Workspace accounts can run under an `Internal` app without public verification).
2. **Microsoft Entra ID (Azure) App Registration:** Register app for `Mail.Send`, `Mail.Read`, `User.Read`, `offline_access` (delegated) and configure redirect URI.
3. **Server Encryption Key:** Configure `EMAIL_TOKEN_ENCRYPTION_KEY` in hosting environment variables.

---

## 16. Open Decisions
1. **Workspace vs. Personal Accounts:** Will KVJ Analytics team members use Google Workspace / Microsoft 365 organisational accounts (allowing internal-only OAuth apps without Google public verification) or personal `@gmail.com` / `@outlook.com` accounts?
2. **CRM Auto-Logging Default:** Should emails sent from THRIVE's Unified Inbox automatically link if a recipient matches a known CRM Contact, or require explicit user toggle per email?
3. **Daily Safety Cap:** Confirm the default per-user daily send cap inside THRIVE (e.g., 100/day for personal accounts, 500/day for Workspace/M365) to protect account reputation.

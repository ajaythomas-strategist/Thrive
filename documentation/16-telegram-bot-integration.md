# THRIVE — Telegram Bot Integration

**Document Status:** Planning Stage 16 (Prompt 16)  
**Product:** THRIVE by KVJ Analytics  
**Module:** Telegram Bot Integration (`thrive` schema)  
**Primary References:**  
- [03-technical-architecture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/03-technical-architecture.md)  
- [05-authentication-and-permissions.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/05-authentication-and-permissions.md)  
- [07-crm-lead-generation.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/07-crm-lead-generation.md)  
- [08-marketing-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/08-marketing-management.md)  
- [12-email-campaign-management.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/12-email-campaign-management.md)  
- [15-landing-page-publishing-lead-capture.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/15-landing-page-publishing-lead-capture.md)

---

## 1. Business Objective

Integrate the **official Telegram Bot API** with THRIVE as a **zero-additional-cost** notification and lightweight command channel so authorised KVJ Analytics team members receive timely business development, marketing, and system alerts without constantly polling THRIVE.

> **Module Boundary:** Prompt 16 covers **Telegram Bot API integration, account linking, notifications, group alerts, and basic commands**. The **Telegram Mini App** interactive mobile experience is covered separately in **Prompt 17**.

---

## 2. Telegram Bot API Architecture

- **Official API Only:** Bot created via `@BotFather` using official HTTPS Telegram Bot API endpoints and Next.js webhook handler (`POST /api/webhooks/telegram`).
- **Webhook Security:** Validated via `X-Telegram-Bot-Api-Secret-Token` header matching a server-only secret (`TELEGRAM_WEBHOOK_SECRET`).
- **Prohibited Approaches:** Zero unofficial MTProto personal-account automation, zero user-account scraping, and zero paid bot platforms.
- **Rate Limits:** Respect official Telegram Bot API limits (~30 messages/second global, ~1 message/second per private chat, ~20 messages/minute per group).

---

## 3. Account Linking

1. Authenticated user opens **THRIVE Profile → Telegram Settings** and clicks **Connect Telegram**.
2. THRIVE generates a cryptographically random, **single-use, short-lived** (e.g., 10-minute TTL) linking token stored hashed in `thrive.telegram_link_tokens`.
3. User opens the official KVJ THRIVE Telegram bot (`t.me/<bot_username>?start=<token>` or sends `/link <token>`).
4. Webhook validates token (existence, unconsumed, unexpired), binds `telegram_user_id` and `private_chat_id` to the THRIVE `user_id`, and **immediately invalidates** the token.
5. **Disconnect / Reconnect:** Users can disconnect inside THRIVE or via `/disconnect`, stopping all personal bot notifications immediately; reconnecting generates a new token.
6. **Auth Boundary:** Linking a Telegram account **never** grants THRIVE login access or bypasses Supabase Auth. All linking/unlinking events are logged in `thrive.audit_logs`.

---

## 4. User Consent and Messaging Permissions

- Telegram bots cannot message users who have not initiated `/start` with the bot.
- Users must explicitly start the bot and link their account; a Telegram `@username` alone is never sufficient.
- Notification categories and priorities are user-configurable; disabling or unlinking stops future user-specific messages immediately.
- Group notifications require explicit Super Admin registration and bot membership in the target group.

---

## 5. Notification Categories

Users can subscribe/unsubscribe per category and priority (`Critical`, `Important`, `Informational`):
- **CRM:** New Lead received, Lead assigned/reassigned, Lead marked `Hot`, Lead awaiting assignment, key status changes.
- **Marketing:** Campaign approved, scheduled, started, completed, paused/failed.
- **Email Campaigns:** Sending started/completed, delivery provider failure, high bounce/complaint warning.
- **Landing Pages:** New enquiry received, spam/abuse spike alert, key publishing events.
- **Management:** Critical system/integration alerts, pending approval requests.

*(Routine minor edits are not sent to Telegram to prevent alert fatigue.)*

---

## 6. Privacy Rules

- **Minimal Content:** Notifications include only non-sensitive identifiers—e.g., `Lead ID (LD-000124)`, `Category`, `Division (Training BD / Project BD)`, `Priority`, `Timestamp`, and an **authenticated THRIVE deep link** (requiring login).
- **Strictly Prohibited in Telegram:** Passwords, OAuth/session tokens, private email bodies, unnecessary personal PII (phone/personal email in groups), and unauthenticated public CRM links.
- **Group Privacy:** Shared groups receive only division-appropriate, pre-approved summary alerts.

---

## 7. Bot Commands (MVP)

| Command | Behaviour |
| :--- | :--- |
| `/start` | Welcome message + instructions (or processes `?start=<link_token>`). |
| `/help` | Lists available commands and link to THRIVE help. |
| `/link` | Explains how to generate a linking token from THRIVE Profile. |
| `/status` | Shows whether the Telegram account is linked to an active THRIVE user (no sensitive data). |
| `/notifications` | Shows current enabled/disabled notification summary + link to THRIVE preferences. |
| `/disconnect` | Unlinks the Telegram account from THRIVE immediately (with confirmation). |

*(No full CRM interface or unauthenticated Lead lookup via bot commands.)*

---

## 8. Basic Bot Interactions

- Inline keyboard buttons on alerts: `Open in THRIVE` (authenticated deep link to Lead, Campaign, or Approval screen) and `Acknowledge` (marks in-app notification read).
- Any callback query (`callback_query`) is validated against the linked THRIVE user's server-side RBAC permissions—a Telegram tap alone never bypasses THRIVE authorisation.

---

## 9. Group Integration (Optional)

- **Supported Groups:** `Management Alerts`, `Marketing Team`, `Training BD`, `Project BD`.
- **Controls:** Explicit Super Admin configuration (`telegram_group_configurations`), verified `chat_id`, strict **Training BD vs. Project BD isolation**, minimal privacy-safe summaries, and one-click Admin disable. Group membership never grants THRIVE login or record access.

---

## 10. Notification Queue and Reliability

- **Async Queue (`thrive.telegram_notification_queue`):** Statuses: `Pending` → `Processing` → `Sent` *(only when Telegram API returns `ok: true`)* | `Retrying` | `Failed` | `Skipped`.
- **Reliability Rules:**
  - Idempotency key prevents duplicate alerts.
  - Transient errors (`429`, `5xx`) retry with exponential backoff respecting `retry_after`.
  - Permanent errors (`403 Forbidden: bot was blocked by the user` or `chat not found`) mark the connection `Blocked/Disconnected` and halt retries.
  - **Fallback:** In-app notifications always remain active; Telegram failures never block core CRM/Lead workflows.

---

## 11. Database Conceptual Model

All entities belong exclusively to the **`thrive` schema** in the independent Central Database (no `UCT`, no `public`, no SQL/DDL here):
- `thrive.telegram_link_tokens` → `user_id`, `token_hash`, `expires_at`, `used_at`.
- `thrive.telegram_user_connections` → `user_id`, `telegram_user_id`, `telegram_chat_id`, `telegram_username`, `status` (`connected`/`blocked`/`disconnected`), `linked_at`, `disconnected_at`.
- `thrive.telegram_notification_preferences` → `user_id`, `category`, `min_priority`, `is_enabled`.
- `thrive.telegram_group_configurations` → `group_name`, `telegram_chat_id`, `division_scope`, `allowed_categories`, `is_active`, `configured_by`.
- `thrive.telegram_notification_queue` → `id`, `target_type` (`user`/`group`), `target_id`, `category`, `priority`, `payload_summary`, `idempotency_key`, `status`, `attempts`, `next_retry_at`.
- `thrive.telegram_delivery_logs` → `queue_id`, `http_status`, `telegram_message_id`, `error_code`, `delivered_at`.

---

## 12. Security Architecture

- `TELEGRAM_BOT_TOKEN` and `TELEGRAM_WEBHOOK_SECRET` stored strictly in server environment variables—never in browser code or DB.
- Webhook validates `X-Telegram-Bot-Api-Secret-Token` on every request; replay/duplicate `update_id` ignored.
- RBAC & division scoping checked before enqueueing any user or group notification.
- All link/unlink, group-config, and failure events audited in `thrive.audit_logs`.

---

## 13. Technology and Cost Feasibility

- **Cost:** **$0 additional cost** using the official free Telegram Bot API + existing Next.js BFF + Central Database `thrive` schema.
- **Constraints:** Requires HTTPS webhook availability on hosting; subject to Telegram rate limits (~30 msg/s global, ~20 msg/min per group).

---

## 14. Integration Dependencies

- **Prompt 05 (RBAC)**, **Prompt 07 (Leads)**, **Prompt 08 (Marketing)**, **Prompt 12 (Email Campaigns)**, **Prompt 15 (Landing Pages)** — consumed via internal notification events.
- **Prompt 17 (Telegram Mini App)** — builds on the bot and user-linking foundation defined here.

---

## 15. MVP / Phase 2 / Future Scope

- **MVP:** Official BotFather setup, secure one-time token account linking, user notification preferences, core CRM/Lead/Assignment/Landing-Page/Campaign alerts, async queue with retries & delivery status, basic commands (`/start`, `/help`, `/link`, `/status`, `/notifications`, `/disconnect`), authenticated THRIVE deep links, optional Admin-configured groups, and audit logging.
- **Phase 2:** Granular per-event filters, richer inline acknowledgement/approval flows, and group management dashboards.
- **Future:** **Telegram Mini App** (Prompt 17) and advanced interactive bot workflows.

---

## 16. Risks and Limitations
- **Bot Token Compromise:** Mitigated by server-only env secrets and instant BotFather `/revoke` procedure.
- **Blocked Bot / Stale Chat ID:** Handled by detecting `403` and falling back to in-app notifications.
- **Alert Fatigue / Group Leakage:** Mitigated by priority filters, minimal payloads, and division-isolated group configs.

---

## 17. Acceptance Criteria
1. **AC-TG-01:** User can link and disconnect their Telegram account using single-use expiring tokens.
2. **AC-TG-02:** Telegram identity alone cannot log into THRIVE or access private CRM data.
3. **AC-TG-03:** Disabling notifications or disconnecting stops subsequent user-specific Telegram alerts.
4. **AC-TG-04:** New Lead, assignment, and landing-page enquiry alerts deliver to authorised connected users without exposing private mailbox content or PII.
5. **AC-TG-05:** Group notifications respect Admin config and Training BD / Project BD isolation.
6. **AC-TG-06:** Failed Telegram deliveries retry safely without blocking core CRM saves, and `Sent` is recorded only on Telegram API confirmation.
7. **AC-TG-07:** Bot token remains server-only; all data stays in `thrive`; zero paid bot services used.

---

## 18. Unresolved Decisions
1. **Group Notifications in MVP:** Confirm whether KVJ Analytics wants shared Telegram groups (`Management`, `Training BD`, `Project BD`) enabled in MVP or deferred to Phase 2.
2. **Quiet Hours:** Confirm whether user-configurable quiet hours (e.g., no non-critical Telegram alerts between 9 PM–8 AM IST) should be included in MVP or Phase 2.

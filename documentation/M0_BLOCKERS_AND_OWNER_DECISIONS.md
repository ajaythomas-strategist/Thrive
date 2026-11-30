# THRIVE — Milestone 0 Blockers & Owner Decisions

**Status:** Assessment Complete *(No owner credentials requested now)*

---

## 1. Active Blockers & Owner Decisions

| ID | Item | Impact / Dependency | Actual Deadline (Blocks) | Recommended Default |
| :--- | :--- | :--- | :--- | :--- |
| **BLK-01 (`OD-01`)** | **Independent Supabase Project Slot & M8 Credentials** | Confirm free-tier slot (if unavailable, requires separate owner-approved alt-host review). Hosted URL, Publishable Key, Secret Key & Migration creds needed at M8. | **M8** *(live DB cutover; does NOT block M1 local build)* | Dedicated free-tier Supabase project (`thrive`, `task_management`, `shared`). |
| **BLK-02 (`OD-02`)** | **Hosting Platform Verification** | Confirm Next.js SSR, serverless timeout, cron, and subdomain support on target host. | **M6 / M8** *(staging/prod deployment; does NOT block M1)* | Existing Next.js-compatible host (e.g., Vercel Hobby / existing VPS). |
| **BLK-03 (`OD-03`)** | **Primary Domain & Isolated Subdomain** | Needed for public landing-page origin isolation & OAuth redirect URIs. | **M5 / M6 / M8** *(does NOT block M1)* | `ap-south-1` region + `pages.<domain>`. |
| **BLK-04 (`OD-04`)** | **Encrypted Non-Git Backup Destination** | Supabase Free lacks automated backups/PITR; raw dumps must never enter Git. | **M8** *(before production go-live)* | Access-restricted encrypted cloud bucket / drive. |
| **BLK-05 (`OD-05`)** | **Official KVJ Logo & Initial Super Admin Email** | Neutral placeholder can be used in M1; `INITIAL_SUPER_ADMIN_EMAIL` stays env-only until M8 live bootstrap. | **M2–M5** *(logo)* / **M8** *(live bootstrap)* | Owner supplies logo file before UI polish & email at M8 env setup. |
| **BLK-06 (`OD-06/07`)** | **Google/Microsoft OAuth & Telegram `@BotFather`** | Needed only when testing live OAuth & Telegram Bot/Mini App. | **M5 / M8** *(live integrations)* | Google Workspace/M365 internal OAuth + `@BotFather` bot. |

---

## 2. Dependency Conflict Identified in Revised Strategy
- **Revised Strategy vs. Approved Master Plan:** Deferring Supabase credentials until **M8** means M1–M7 cannot run live PostgreSQL/RLS/Auth integration tests during M1–M7 (unless local Supabase Docker is used—unverified). Full runtime DB/RLS/Auth verification will occur in **M8**, making M8 a critical high-risk integration gate that requires explicit owner approval of the revised sequence.

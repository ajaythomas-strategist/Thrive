# THRIVE — Milestone 0 Infrastructure Requirements

**Status:** Assessment Only *(Zero services provisioned, zero DNS changed, zero paid services activated)*

---

## 1. Infrastructure Component Assessment

| Component | Requirement | Free-Tier / Zero-Cost Feasibility | Unverified / Owner-Dependent Constraints |
| :--- | :--- | :--- | :--- |
| **1. Central Database (Supabase)** | New independent Supabase project (`thrive`, `task_management`, `shared`, `auth` schemas; zero `UCT`). | **₹0** if a free-tier project slot is available in owner's org. | Free tier limits: typically 2 active free projects/org, 500 MB DB, 1 GB Storage, 50K MAU, 7-day inactivity pause. **If no free slot exists, do not switch DBs silently—requires separate owner-approved architecture review.** |
| **2. Next.js Web Hosting** | Supports Next.js App Router (SSR + BFF API routes), environment secrets, and scheduled cron triggers. | **₹0** on existing/free tier (e.g., Vercel Hobby or existing VPS). | Verify serverless function timeouts (e.g., 10s on Hobby), monthly bandwidth, and cron frequency limits. |
| **3. Domain & Subdomain** | Primary app domain (e.g., `thrive.kvjanalytics...`) + **isolated landing-page subdomain** (e.g., `pages.kvjanalytics...`) with SSL/HTTPS. | **₹0** if using owner's existing domain & DNS. | Separate origin is strongly recommended for landing-page cookie/XSS isolation. |
| **4. Backup Storage** | Encrypted, access-restricted **non-Git** destination for scheduled `pg_dump` and `thrive-assets` backups. | **₹0** if using existing encrypted cloud bucket/drive. | Supabase Free tier has **no** automated daily backups or PITR. Never store raw DB dumps in Git. |
| **5. Google & Microsoft OAuth** *(M5)* | Google Cloud OAuth 2.0 Client + Microsoft Entra ID App Registration (delegated scopes only). | **₹0** official APIs. | Google public verification required if connecting personal `@gmail.com` accounts; Workspace internal app avoids public verification. |
| **6. Telegram Bot & Mini App** *(M5/M7)* | Official `@BotFather` bot token, HTTPS webhook URL, and Mini App HTTPS URL. | **₹0** official Bot API & Mini Apps SDK. | Subject to ~30 msg/s global, 1 msg/s per chat rate limits. |
| **7. Bulk Email / Paid Ads / WABA / AI** | External ESP/SMTP, Meta/Google/LinkedIn Ad APIs, WhatsApp Cloud API, AI image gen. | **Deferred / Disabled (₹0 in v1)**. | Explicitly disabled behind Admin flags until owner approves cost & external setup. |

---

## 2. Cost Summary
- **v1 Target Software & Licensing Cost:** **₹0** (MIT open-source stack: Next.js, React, Tailwind, Zod, MJML, CodeMirror 6, Fabric.js, DOMPurify, Vitest, Playwright, k6).
- **Infrastructure Cost:** **₹0 additional** *contingent on* verified free-tier Supabase slot, existing hosting/domain, and non-Git backup destination. Any upgrade above ₹0 requires explicit owner approval.

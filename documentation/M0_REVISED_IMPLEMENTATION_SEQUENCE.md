# THRIVE — Milestone 0 Reconciled Implementation Sequence *(Proposed)*

**Status:** **Proposed** *(Preserves `MASTER_IMPLEMENTATION_PLAN.md` M1–M8 baseline; awaiting owner approval)*

---

## 1. Preserved Baseline Sequence (M1–M8) with Local-First Supabase Strategy
Entire modules remain in their approved `MASTER_IMPLEMENTATION_PLAN.md` milestones. Only the **hosted Supabase connection & live deployment** are deferred to **M8**:

- **M0 — Assessment & Preparation:** Workspace/Docker check, offline Supabase prep, blockers & owner decisions.
- **M1 — Core Foundation, Auth & RBAC:** Next.js app shell, BFF RBAC, Auth structure, prepared `thrive` SQL migrations & RLS (tested via local Supabase if Docker is started, or Vitest/BFF mocks).
- **M2 — CRM Foundation:** Organisations, Departments, Contacts, Leads, Sources, Attribution, Routing.
- **M3 — Shared Commercial Engine:** Opportunities, Proposals, Approvals, Shared Activities & Follow-ups.
- **M4 — Training BD & Project BD:** Division catalogues, scoping extensions, strict cross-division isolation.
- **M5 — Marketing & Communications:** Marketing Campaigns, 1:1 Gmail/Outlook, Unified Inbox, MJML Email Designer, Consent/Suppression, WhatsApp `wa.me`, Telegram Bot.
- **M6 — Creative & Landing Pages:** Fabric.js Poster Studio (`5 MB` cap), CodeMirror 6 Landing Page Builder, `<iframe sandbox>`, Public Lead Capture.
- **M7 — Social/Ads & Telegram Mini App:** Social Registry, Content Calendar, Ad Budget Governance, `/tg/*` Mini App (`initData` HMAC), full cross-module Security/Integration/k6 QA prep.
- **M8 — Revenue Analytics, Live Supabase Integration & Production Readiness:** Connect owner-supplied hosted Supabase URL, Publishable Key, server-only Secret Key & Migration creds; apply migrations & seeds; verify live RLS/Auth/Storage; CEO/Division Analytics verification; encrypted non-Git `pg_dump` restore test; production deployment.

---

## 2. Approval Note
`MASTER_IMPLEMENTATION_PLAN.md` has **not** been overwritten. This reconciled local-first M1–M7 → hosted M8 execution model remains **Proposed** until explicit owner approval.

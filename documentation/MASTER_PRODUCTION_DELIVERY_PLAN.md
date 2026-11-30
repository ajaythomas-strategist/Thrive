# THRIVE by KVJ Analytics — Master Production Delivery Plan

**Research & Baseline Date:** 2026-11-28  
**Stack:** Next.js 15.5.29 (App Router), React 19, TypeScript 5.8, Tailwind CSS v4, Supabase SSR/PostgreSQL 15+, Vitest 3.1, Playwright 1.51.

---

## A. Executive Summary
- **Current State:** Complete Next.js 15 modular monolith with 17 AppShell routes connected to BFF APIs, offline SQL migrations `001`–`009` + `seed.sql`, `38/38` Vitest tests, `11/11` mocked-repo Playwright E2E tests, and `55/55` build routes.
- **Target State:** Dedicated THRIVE Supabase project (separate from `DayFlow` PROD and `UCT`), live PostgreSQL RLS verified, encrypted non-Git backup & restore tested, OAuth (`OD-06`) & Telegram (`OD-07`) configured, and isolated `pages.` subdomain (`OD-03`) live.
- **Production-Readiness Gap:** Live DB provisioning/cutover (`OD-13`–`OD-15`), live RLS verification, backup restore test, and external credentials (`OD-03`, `OD-06`, `OD-07`).

## B. Architecture Baseline
Modular Monolith (Next.js App Router + BFF Route Handlers) backed by Supabase Auth, PostgreSQL (`thrive` + `shared` schemas), and Supabase Storage. See [C4_ARCHITECTURE.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/C4_ARCHITECTURE.md).

## C. Technical Decisions & Cost Model
- **Zero-Cost Baseline (₹0/mo additional):** Next.js 15 + Supabase Free Tier + Vercel/existing SSR host + MIT libraries (`fabric`, `@uiw/react-codemirror`, `zod`, `vitest`, `playwright`, `k6`).
- **Deferred Paid Upgrades (Owner Approval Required):** Supabase Pro (`~$25/mo` for PITR if DB > 4 GB), Bulk ESP (`OD-10`), Paid Ad/WhatsApp APIs (`OD-12`).

## D. Task Breakdown & E. Dependency Graph
```mermaid
flowchart LR
  T1["OD-13: Confirm Dedicated Supabase Project"] --> T2["OD-14: Set Server Env & Backup Path"]
  T2 --> T3["OD-15: Apply Migrations 001-009 & seed.sql"]
  T3 --> T4["Live PostgreSQL RLS & Auth Verification"]
  T4 --> T5["Staging k6 Load & Backup Restore Test"]
  T5 --> T6["OD-03/06/07: Subdomain, OAuth & Telegram"]
  T6 --> T7["Gate 8: Production Release Approval"]
```

| Task ID | Milestone | Module | Priority | Effort | Owner Approval | Expected Evidence |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **PD-01** | M0 | Infra | Critical | 15m | **Yes (`OD-13`)** | Dedicated Supabase project ref confirmed |
| **PD-02** | M0 | Security/Ops | Critical | 15m | **Yes (`OD-14`)** | `.env.local` / prod secrets + non-Git `BACKUP_OUT_DIR` |
| **PD-03** | M3 | Database | Critical | 20m | **Yes (`OD-15`)** | `001`–`009` + `seed.sql` applied cleanly |
| **PD-04** | M7 | QA/RLS | Critical | 30m | No (post-cutover) | Live Supabase Auth + PostgreSQL RLS matrix pass |
| **PD-05** | M8 | Ops/Perf | High | 30m | No (staging) | `scripts/backup-thrive.sh` restore + `k6` staging report |
| **PD-06** | M6 | Integrations | Medium | 45m | **Yes (`OD-03/06/07`)** | Live OAuth, Telegram Bot, `pages.` subdomain |
| **PD-07** | M9 | Deployment | Critical | 20m | **Yes (Gate 8)** | Production deploy + `/api/health` 200 OK |

## F. Milestone Roadmap & G–I. Gates
1. **G1–G2 (Code & Schema Offline):** `VERIFIED` / `PARTIALLY VERIFIED` (completed).
2. **G3–G4 (Live DB & RLS):** Pending `PD-01`–`PD-04`.
3. **G5–G8 (Integrations, Backup Restore, Staging k6, Prod Launch):** Pending `PD-05`–`PD-07`.

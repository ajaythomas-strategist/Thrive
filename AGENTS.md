# Thrive — Engineering & Design Instructions (`AGENTS.md`)

These instructions govern **all** development work on **Thrive** (Project & Task Management + Marketing Tracker). Follow them on every task and every phase.

---

## 1. Product Identity & Scope
- **Product:** Thrive — internal team **Project & Task Management + Marketing Tracker**.
- **Users & Roles:** `admin` (full workspace, team, budget & project control) and `member` (assigned projects, tasks, content items, marketing updates).
- **Budget Constraint:** **100% free tiers** (GitHub, Vercel Hobby, Supabase Free). Do not introduce paid SDKs, paid hosted services, or unnecessary heavy dependencies.

---

## 2. Locked Tech Stack
- **Framework:** Next.js (App Router) + TypeScript (`strict: true`).
- **Styling:** Tailwind CSS v4 + `shadcn/ui` (Radix UI primitives).
- **Animations:** `framer-motion` (wrapped in reusable components under `src/components/motion/`).
- **Icons & Charts:** `lucide-react` and `recharts`.
- **Forms & Validation:** `react-hook-form` + `zod` (shared schemas for client & server).
- **Backend / Database / Auth / Storage:** Supabase (PostgreSQL + RLS + Auth + Storage).
- **Hosting & CI/CD:** GitHub → Vercel (Preview deploys on PRs, Production from `main`).

---

## 3. Visual Direction: Nordic Luxe (Warm Ivory + Forest Green Glassmorphism)
Every screen must feel **refined, architectural, warm, and luxury-editorial** — never generic blue/purple SaaS.

- **Canvas & Ambient Depth:** Warm Ivory `#F7F5EF` base with whisper-soft ambient refractions of Forest Green `#174C3C`, Teal `#268C83`, Burnt Orange `#D97745`, and Muted Gold `#D5A642`.
- **Surfaces:** Pure White `#FFFFFF` (translucent frosted `rgba(255,255,255,0.88)` where layered), crisp `1px` warm stone borders `#E8E5DA`, and subtle deep-forest tinted shadows.
- **Nordic Luxe Palette:**
  - **Primary (Brand / Active / CTA):** Forest Green `#174C3C` (Success BG `#E9F3EA`)
  - **Colleges / Analytics Accent:** Teal `#268C83`
  - **Marketing / Highlights:** Burnt Orange `#D97745` (Warning BG `#FBF0DF`)
  - **Corporate / Accents:** Muted Gold `#D5A642`
  - **Danger / Lost / Expenses:** Muted Clay `#B85C5C`
  - **Typography Ink:** Deep Forest Charcoal `#1E2C27` primary, Slate Sage `#75847B` secondary (always high contrast).
- **Typography:** `Inter` (`400`, `500`, `600`, `700`) with tight display tracking (`-0.025em` to `-0.03em`) + `JetBrains Mono` for codes/IDs + `tabular-nums` on all KPI numbers, budgets, dates, and counters.
- **Layout & Hierarchy:** Generous whitespace, `rounded-2xl` cards, `rounded-xl` controls, hairline borders, crisp Table + Board toggles on pipelines.

---

## 4. Motion & Micro-Interaction Rules
- Centralize animation presets in `src/components/motion/` (consistent spring & cubic-bezier easing).
- Keep UI transitions snappy: `150–250ms` for hovers/controls, `250–400ms` for page/modal entrances.
- Use `layoutId` for smooth shared-element highlights (sidebar active pill, view switcher tabs: Board / List / Calendar, filter tabs).
- Use subtle staggered reveals for KPI grids, project cards, and Kanban columns.
- Always respect `prefers-reduced-motion` via `<MotionConfig reducedMotion="user">`.
- Animate `transform` and `opacity` only — never animate expensive layout/blur properties continuously.

---

## 5. Architecture & Data-Layer Rules
- **Repository / Service Boundary:** All data reads/writes go through `src/lib/data/` interfaces (e.g., `projects`, `tasks`, `campaigns`, `contentItems`, `team`).
  - **Phase 3 (UI/UX):** Backed by rich, realistic mock data inside `src/lib/data/mock/`.
  - **Phase 4 (Supabase):** Swap implementations to `src/lib/data/supabase/` (Server Actions + Supabase SSR client) **without rewriting UI components**.
- **Server-First:** Prefer React Server Components for initial page data; keep `"use client"` strictly on interactive leaves (Kanban drag-and-drop, charts, modals, forms, Framer Motion wrappers).
- **Validation:** Every mutation validates inputs with a shared Zod schema from `src/lib/validators/`.
- **State:** Keep URL search params for filters/tabs where helpful; show optimistic UI or clean loading skeletons and toast feedback for every mutation.

---

## 6. Security & Free-Tier Discipline
- Enable **Row Level Security (RLS)** on every Supabase table before shipping. Never rely on client-side UI hiding alone for `admin` vs `member` permissions.
- Never commit `.env.local` or secrets. Only expose `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to the browser. Never expose `SUPABASE_SERVICE_ROLE_KEY` client-side.
- Keep Supabase storage uploads compressed/bounded (free tier = 1 GB storage, 500 MB DB).
- Keep images optimized (`next/image`) and bundle size lean (dynamic imports for heavy chart/calendar widgets if needed).

---

## 7. Phased Workflow & Quality Bar
1. **Phase 1 — Architecture & Instructions:** Lock stack, theme, and rules (`AGENTS.md`, `docs/ARCHITECTURE.md`).
2. **Phase 2 — Feature Discovery & Docs:** Finalize features, MVP scope, roles, and DB schema in `docs/FEATURES.md`.
3. **Phase 3 — Premium UI/UX Build:** Build design system, motion primitives, layout shell, and interactive screens with mock data.
4. **Phase 4 — Supabase Integration:** Auth, Postgres migrations, RLS policies, Storage, and live data wiring.
5. **Phase 5 — GitHub & Vercel Launch:** Clean repo, CI/build checks, Vercel env vars, and end-to-end verification.

Before finishing any coding phase:
- Run `npm run lint`, TypeScript check (`npx tsc --noEmit`), and `npm run build` with zero errors.
- Verify responsive layouts across desktop and mobile, keyboard focus states, and console cleanliness.
- Check that no dead buttons, broken empty states, or unstyled overflow states remain.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

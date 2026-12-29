# Thrive — Technical Architecture Blueprint

**Product:** Thrive — Project & Task Management + Marketing Tracker  
**Team Model:** Internal team (`admin` + `member`)  
**Theme:** Light Theme + Bold Colors + Glassmorphism  
**Cost Target:** \$0 / month (100% Free Tiers)

---

## 1. System Overview

```mermaid
flowchart LR
    U["Team Browser (Desktop & Mobile)"] --> V["Vercel Hobby (Next.js App Router)"]
    V -->|"SSR & Server Actions"| SA["App Logic + Zod Validation"]
    SA -->|"Phase 3: Mock Repository"| M["In-Memory / Local Mock Data"]
    SA -->|"Phase 4: Supabase SSR Client"| SB["Supabase Free Tier"]
    SB --> DB["PostgreSQL + RLS"]
    SB --> AU["Supabase Auth"]
    SB --> ST["Supabase Storage"]
    GH["GitHub Repository"] -->|"Auto Preview & Prod Deploy"| V
```

---

## 2. Locked Technology Stack

| Layer | Technology | Role | Free-Tier Limits |
| :--- | :--- | :--- | :--- |
| **Framework** | Next.js (App Router) + TypeScript | Full-stack UI, SSR, RSC, Server Actions | Unlimited local dev; generous Vercel Hobby limits |
| **Styling** | Tailwind CSS v4 + `shadcn/ui` | Design tokens, accessible Radix primitives, glass surfaces | Free / open source |
| **Motion** | Framer Motion | Page transitions, `layoutId` pills, spring micro-interactions | Free / open source |
| **Icons** | Lucide React | Crisp, consistent stroke iconography | Free / open source |
| **Charts** | Recharts | Campaign ROI, spend vs budget, task velocity charts | Free / open source |
| **Forms & Validation** | React Hook Form + Zod | Type-safe forms and server-side input validation | Free / open source |
| **Database** | Supabase PostgreSQL | Relational data + Row Level Security (RLS) | 500 MB DB; pauses after 7 days idle |
| **Auth** | Supabase Auth | Email/password (+ optional magic link / Google OAuth) | Up to 50,000 MAU |
| **File Storage** | Supabase Storage | Campaign creatives, task attachments, avatars | 1 GB storage |
| **Source Control** | GitHub | Version control, branches, PR reviews | Unlimited free private/public repos |
| **Hosting & CI/CD** | Vercel Hobby | Auto-deploy `main` + PR preview URLs | Non-commercial free tier; automatic HTTPS |

> **Free-tier operational notes:**
> - **Supabase auto-pause:** Free projects pause after 7 days of inactivity and can be restored from the dashboard in seconds. Keep schema migrations versioned in `supabase/migrations/` for reproducibility.
> - **Vercel Hobby plan:** Ideal for internal prototypes, learning, and personal/non-commercial projects. If Thrive later becomes commercial production infrastructure, upgrading Vercel or self-hosting is seamless because it uses standard Next.js.

---

## 3. Folder Structure

```text
Thrive/
├── AGENTS.md                      # Persistent engineering & design rules
├── docs/
│   ├── ARCHITECTURE.md            # This document
│   └── FEATURES.md                # Feature spec, MVP scope & DB schema (Phase 2)
├── supabase/
│   ├── migrations/                # SQL schema & RLS policies (Phase 4)
│   └── seed.sql                   # Optional sample seed data (Phase 4)
├── public/                        # Logos, static graphics, OG assets
└── src/
    ├── app/
    │   ├── (auth)/                # Login, invite/signup, password reset
    │   ├── (workspace)/           # Authenticated app shell (glass sidebar + topbar)
    │   │   ├── page.tsx           # Executive Command Dashboard (all segments + YoY radar)
    │   │   ├── work/              # Unified Projects & Tasks (Projects, Board, List, My Tasks, Google-style Calendar)
    │   │   ├── colleges/          # College Trainings (Pipeline+Depts, Batches, Payments/Profit, YoY Follow-Ups, Daily Planner)
    │   │   ├── courses/           # Online & In-Office Courses (Leads, Batches/Students, Fees/Profit, Daily Planner)
    │   │   ├── projects/          # Client Analytics & Automation Projects (Pipeline, Delivery, Payments/Profit, Daily Planner)
    │   │   ├── corporate/         # Corporate Trainings (Pipeline, Programs, Payments/Profit, Daily Planner)
    │   │   ├── marketing/         # Cross-Segment Marketing Tracker (Campaigns, Content Calendar, Analytics, Daily Planner)
    │   │   ├── team/              # Team directory, invites & role management
    │   │   └── settings/          # Profile, workspace currency (default INR), catalogs & RBAC visibility
    │   ├── layout.tsx             # Root layout, fonts, MotionConfig, ambient mesh
    │   └── globals.css            # Tailwind v4 theme + glassmorphism utilities
    ├── components/
    │   ├── ui/                    # Glass Card, Button, Badge, Modal, Drawer, Input, Table
    │   ├── motion/                # FadeIn, StaggerGrid, AnimatedTabs, PageTransition
    │   ├── layout/                # Glass Sidebar, Floating Topbar, Command Search, Mobile Nav
    │   └── features/
    │       ├── dashboard/         # KPI bento cards, activity feed, upcoming deadlines
    │       ├── projects/          # Project cards, progress rings, detail tabs
    │       ├── tasks/             # Kanban board, task drawer, filter bar, list view
    │       ├── marketing/         # Campaign cards, content calendar, budget/KPI charts
    │       └── team/              # Member cards, role badge, invite modal
    ├── lib/
    │   ├── data/                  # Swappable data layer (mock/ in Phase 3 -> supabase/ in Phase 4)
    │   ├── supabase/              # client.ts, server.ts, middleware.ts (Phase 4)
    │   ├── validators/            # Shared Zod schemas
    │   └── utils.ts               # cn(), date/currency formatters, status helpers
    └── types/                     # Domain models & generated Supabase DB types
```

---

## 4. Light + Bold Glassmorphism Design System

### Surface Hierarchy
1. **Ambient Canvas (`--bg-canvas`):** `#F6F7FB` with soft, blurred radial color orbs (Indigo `#6366F1` at 14%, Rose `#F43F5E` at 10%, Sky `#0EA5E9` at 12%, Amber `#F59E0B` at 8%).
2. **Primary Glass Shell (Sidebar / Topbar):** `rgba(255, 255, 255, 0.72)` + `backdrop-blur-2xl` + `border: 1px solid rgba(255, 255, 255, 0.85)`.
3. **Glass Cards & Panels:** `rgba(255, 255, 255, 0.78)` + `backdrop-blur-xl` + subtle ring `rgba(15, 23, 42, 0.06)` + soft cool-tinted shadow.
4. **Elevated Popovers / Modals / Drawers:** `rgba(255, 255, 255, 0.90)` + `backdrop-blur-2xl` + crisp highlight top border for unmistakable readability.

### Bold Color Tokens
| Purpose | Color | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Brand Primary** | Electric Indigo → Violet | `#4F46E5` → `#7C3AED` | Primary CTAs, active nav pill, focus rings, key charts |
| **Marketing Energy** | Coral Rose / Magenta | `#F43F5E` / `#DB2777` | Campaign highlights, launch badges, social channels |
| **Success / Growth** | Vivid Emerald | `#10B981` | Completed tasks, live campaigns, positive ROI deltas |
| **Review / Attention** | Bold Amber | `#F59E0B` | Pending review, nearing deadline, budget threshold |
| **Planning / Info** | Electric Sky | `#0EA5E9` | Scheduled posts, backlog/planning tags, web channel |
| **Typography Ink** | Deep Slate | `#0F172A` / `#475569` | High-contrast titles & body copy on light glass |

### Typography
- **Display & UI Font:** `Plus Jakarta Sans` (or `Inter`) loaded via `next/font/google`.
- **Numbers & Metrics:** `tabular-nums` utility on every KPI, budget, percentage, and date badge.

---

## 5. Role-Based Access Control (RBAC)

Enforced in **both** UI (UX clarity) and **Supabase RLS** (true security) in Phase 4:

| Capability | Admin | Member |
| :--- | :---: | :---: |
| View workspace dashboard & team overview | Yes | Yes |
| Create / edit / archive projects | Yes | Assigned / configurable |
| Create / update / comment on tasks | Yes | Yes |
| Delete tasks or projects | Yes | Own drafts only (or Admin-only) |
| Manage marketing campaigns & budgets | Yes | View + update assigned content/tasks |
| Invite / remove team members & change roles | Yes | No |
| Workspace settings & channel configuration | Yes | No |

*(Exact permissions will be finalized in `docs/FEATURES.md` during Phase 2.)*

---

## 6. Clean Mock → Supabase Swap Strategy

To make Phase 3 fast and Phase 4 effortless:
- Define canonical TypeScript domain types in `src/types/domain.ts`.
- Define typed data-access interfaces in `src/lib/data/types.ts`.
- Implement `src/lib/data/mock/` in Phase 3 with realistic projects, tasks, marketing campaigns, content calendar items, and team members.
- Implement `src/lib/data/supabase/` in Phase 4 using `@supabase/ssr` and Server Actions, then flip the export in `src/lib/data/index.ts`.

---

## 7. Deployment & Environment Variables (Phase 5)

Required environment variables (stored locally in `.env.local`, configured in Vercel Project Settings):
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase public anon key (safe with strict RLS)
- `NEXT_PUBLIC_APP_URL` — Localhost in dev, Vercel domain in prod (for auth redirects)

Git workflow:
- `main` branch → Production on Vercel
- Feature branches / PRs → Isolated Vercel Preview Deployments

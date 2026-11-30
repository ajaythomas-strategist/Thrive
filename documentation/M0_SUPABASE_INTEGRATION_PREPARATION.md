# THRIVE — Milestone 0 Supabase Integration Preparation

**Purpose:** Define exactly what can be prepared **offline without Supabase credentials** during M1–M7 versus what **strictly requires owner-provided Supabase credentials** in M8.  
*(No mock credentials will be treated as real configuration, and no alternative database will be created.)*

---

## 1. Work Preparable Without Credentials (M1–M7)

1. **Versioned SQL Migration Files (`supabase/migrations/`):**
   - Schema creation (`thrive`, `shared`, `task_management` stub—zero `UCT`, zero `public` app tables).
   - All conceptual tables, foreign keys, `parent_opportunity_id` renewals, unique constraints, and composite indexes.
   - Least-privilege schema grants & PostgREST exposure configuration notes.
2. **Row Level Security (RLS) Policies:**
   - Complete RLS policies for every `thrive` table enforcing `auth.uid()`, active `thrive.users` status, `Own Only` default, `Training BD` vs. `Project BD` isolation, and owner-only `email_accounts`.
3. **Database Functions & Triggers:**
   - `updated_at` auto-timestamp triggers, immutable `audit_logs` / `proposal_versions` protections, and one-time Super Admin bootstrap function (reading owner-supplied env email at runtime).
4. **Storage Bucket Definitions & Policies:**
   - `thrive-assets` bucket definition, MIME/size rules (2 MB email-safe / 5 MB poster), and draft-private vs. published-public path policies.
5. **Seed Scripts (`supabase/seed.sql`):**
   - Configurable masters: Roles & Permissions, 20 `activity_types`, `activity_outcomes`, `lead_sources`, `marketing_channels`, `project_categories`, `opportunity_lost_reasons`, and initial KVJ template categories (zero hardcoded Admin email or secrets).
6. **Application & Auth Integration Layer:**
   - Next.js SSR Supabase client/middleware structure, Zod validation, BFF RBAC, and repository/service interfaces testable against unit/mocked integration tests.
7. **Execution, Verification & Rollback Runbooks:**
   - Step-by-step migration order, post-migration verification scripts (checking RLS enabled, zero `UCT` refs, zero `public` tables), and per-migration rollback scripts.

---

## 2. Work Strictly Requiring Owner Credentials (M8 Final Integration)

> **Five-Tier Credential Security Separation:**
> 1. **Supabase Project URL & Publishable Key:** App/client configuration (`NEXT_PUBLIC_*`).
> 2. **User JWT:** Normal authenticated requests enforced by PostgreSQL RLS.
> 3. **Supabase Secret / Service Role Key:** Strictly server-only for narrowly scoped privileged ops (public form ingestion, Telegram webhooks, OAuth BFF, bootstrap)—never exposed to browsers and never used as a substitute for user-level RLS.
> 4. **Database Migration Credentials:** Separate DB connection credentials used strictly for migration execution.
> 5. **OAuth Token Encryption (`OAUTH_TOKEN_ENCRYPTION_KEY`):** Dedicated AES-256-GCM application key—**never** reuse the Supabase Service Role Key for encryption.

1. Connecting Next.js hosting & local `.env` to the owner-provided Supabase Project URL, Publishable Key, server-only Secret/Service Role key, and Migration credentials.
2. Applying `supabase/migrations/` to the live Central Database and running `seed.sql`.
3. Configuring Supabase Auth (disabling public signup, setting redirect URLs, executing one-time Super Admin bootstrap).
4. Creating `thrive-assets` bucket and verifying Storage RLS policies live.
5. Running live integration, RLS/IDOR, and k6 load tests against the real Central Database.

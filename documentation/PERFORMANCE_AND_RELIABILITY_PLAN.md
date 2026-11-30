# THRIVE — Performance & Reliability Plan

- **Database Indexing & RLS Optimization:** All RLS policies in `009` wrap `auth.uid()` in `(SELECT auth.uid())` (initPlan single-evaluation per query). Indexes cover `owner_id`, `business_division`, `stage`, `actual_close_date`, `due_at`, and `normalised_domain`.
- **Connection Pooling:** Use Supabase Supavisor Transaction Mode (port `6543`) for Next.js serverless/SSR BFF queries and Direct Connection only for migrations and `pg_dump` (`scripts/backup-thrive.sh`).
- **Pagination & Payload Caps:** Server-side `.range()` pagination (max 100 rows), 50 KB public form cap, 2 MB email image cap, 5 MB poster asset cap.
- **Staging Load Target (`OD-11`):** `tests/load/thrive-smoke.js` (`k6`) targeting 1,000 simulated VUs in staging only.

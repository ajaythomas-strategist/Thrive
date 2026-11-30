# THRIVE — Performance & Reliability Readiness Report

- **Query Efficiency & Pagination:** Server-side `.range()` pagination (default 25, max 100) on `organisations`, `contacts`, `leads`; indexed columns (`owner_id`, `business_division`, `stage`, `actual_close_date`, `due_at`, `normalised_domain`).
- **Payload & Asset Caps:** 50 KB public form payload limit, 2 MB email image cap, 5 MB poster asset cap (`POSTER_IMAGE_MAX_BYTES`).
- **Staging Load Test Plan (`tests/load/thrive-smoke.js`):** Configured for `k6` staging ramp-up (10 → 50 → 100 → 1,000 simulated concurrent users against isolated staging `BASE_URL`). Not executed against `DayFlow` production.
- **Status:** `PARTIALLY VERIFIED` (code/indexes/script ready; live staging `k6` run pending).

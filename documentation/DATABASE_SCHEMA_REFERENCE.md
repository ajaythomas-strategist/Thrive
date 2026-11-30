# THRIVE — Database Schema Reference

- **Migrations:** `20261128000001` through `20261128000009` in `supabase/migrations/`, plus `supabase/seed.sql`.
- **Security Functions (`thrive.*`):** `set_updated_at()`, `is_active_user(uid)`, `has_role(uid, role_code)`, `user_division(uid)`, `record_audit_event(...)`, `bootstrap_super_admin(...)` — all `SECURITY DEFINER` functions pin `SET search_path = thrive, ... , pg_temp`.
- **Alignment & RLS Matrix:** See [SCHEMA_BFF_ALIGNMENT_REPORT.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/SCHEMA_BFF_ALIGNMENT_REPORT.md) and [THRIVE_RLS_ACCESS_MATRIX.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/THRIVE_RLS_ACCESS_MATRIX.md).

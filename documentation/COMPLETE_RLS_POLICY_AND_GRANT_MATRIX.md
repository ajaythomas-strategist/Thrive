# THRIVE — Complete RLS Policy & Grant Matrix (Migrations 001–010)

## 1. Grants Summary (`009` + `010`)
- `GRANT USAGE ON SCHEMA thrive, shared TO authenticated;`
- `REVOKE ALL ON ALL TABLES IN SCHEMA thrive FROM authenticated, anon;`
- `GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA thrive TO authenticated;` (**No `DELETE` grant on business tables**)
- `GRANT DELETE ON thrive.user_roles TO authenticated;` (protected by `pol_thrive_user_roles_manage_admin` + trigger `trg_prevent_last_super_admin` in `010`)
- `REVOKE UPDATE, DELETE ON thrive.audit_logs FROM authenticated, anon;`

## 2. `SECURITY DEFINER` Functions Inventory
| Function | `SET search_path` | `EXECUTE` Grants (`010`) | Purpose |
| :--- | :--- | :--- | :--- |
| `thrive.is_active_user(uid)` | `thrive, shared, auth, pg_temp` | `authenticated` (via RLS) | Checks `status='active'` & `is_globally_disabled=false` |
| `thrive.has_role(uid, role_code)` | `thrive, auth, pg_temp` | `authenticated` (via RLS) | Checks active user + `user_roles` |
| `thrive.user_division(uid)` | `thrive, auth, pg_temp` | `authenticated` (via RLS) | Returns active user division |
| `thrive.record_audit_event(...)` | `thrive, pg_temp` | `service_role` ONLY (`010` revoked from `PUBLIC/anon/authenticated`) | Trusted audit log insert |
| `thrive.bootstrap_super_admin(...)` | `thrive, shared, auth, pg_temp` | `service_role` ONLY (`010` revoked from `PUBLIC/anon/authenticated`) | One-time Super Admin bootstrap |
| `thrive.prevent_last_super_admin_removal()` | `thrive, pg_temp` | Trigger on `user_roles` | Blocks removing/demoting last `super_admin` |
| `thrive.guard_commercial_approval_update()` | `thrive, pg_temp` | Trigger on `commercial_approvals` | Blocks replay, `requested_by` tamper, self-approval |

## 3. Policy Coverage (`002`–`010`)
All `thrive.*` and `shared.profiles` tables have `ENABLE ROW LEVEL SECURITY` and explicit `SELECT`/`INSERT`/`UPDATE` policies (`(SELECT auth.uid())` initPlan optimized in `009`/`010`). `email_accounts` and `email_messages` are strictly `owner_user_id = (SELECT auth.uid())`.

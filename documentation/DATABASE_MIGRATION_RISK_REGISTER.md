# THRIVE — Database Migration Risk Register (Offline Audit)

**Audit Scope:** Offline inspection of `supabase/migrations/20261128000001` through `20261128000008` and `supabase/seed.sql`. Zero SQL executed against hosted Supabase.

---

## 1. Per-Migration Risk & Repeatability Matrix

| Migration | Objects Created / Modified | RLS & Privileges | Functions / Triggers / `SECURITY DEFINER` | Repeatability | DayFlow / Cross-Schema Risk | Rollback Feasibility |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **001** `m1_schemas_and_core_auth` | Schemas: `shared`, `thrive`, `task_management`. Tables: `shared.profiles`, `thrive.roles`, `permissions`, `role_permissions`, `users`, `user_roles`, `audit_logs`. | `GRANT USAGE ON SCHEMA shared, thrive TO authenticated`. No table-level `GRANT`s. | `set_updated_at()`, `is_active_user()`, `has_role()`, `user_division()`, `record_audit_event()`, `bootstrap_super_admin()` (5 `SECURITY DEFINER` with `SET search_path`). **Triggers** `trg_shared_profiles_updated_at`, `trg_thrive_users_updated_at` lack `DROP TRIGGER IF EXISTS`. | **NOT REPEATABLE** (triggers will fail on re-run) | **HIGH:** Creates `shared`, `task_management`, and `shared.profiles` which may collide with `DayFlow` objects on `srlflfekiftfuteqegwf`. | `DROP SCHEMA thrive CASCADE` (cannot safely drop `shared` or `task_management` if shared with DayFlow). |
| **002** `m1_rls_and_audit_policies` | Enables RLS on 7 M1 tables; `REVOKE UPDATE, DELETE ON thrive.audit_logs`; 8 `SELECT/INSERT/UPDATE/ALL` policies. | `DROP POLICY IF EXISTS` used on all 8 policies. | Uses `thrive.is_active_user()`, `thrive.has_role()`. | **Repeatable** | Low (scoped to `shared.profiles` & `thrive.*`). | `DROP POLICY IF EXISTS` per policy. |
| **003** `m2_crm_orgs_contacts_leads` | Tables: `lead_sources`, `organisations`, `departments`, `contacts`, `leads`, `lead_assignment_history`. | RLS enabled on all 6 tables; `SELECT` policies on 4 tables; **0 policies on `departments` & `lead_assignment_history`**; **no `INSERT`/`UPDATE`/`DELETE` policies** on any table. | Trigger `trg_thrive_organisations_updated_at` lacks `DROP TRIGGER IF EXISTS`. | **NOT REPEATABLE** (trigger) | None (`thrive` only). | `DROP TABLE` in reverse FK order. |
| **004** `m3_opportunities_proposals_activities` | Tables: `opportunity_lost_reasons`, `opportunities`, `opportunity_stage_history`, `proposals`, `proposal_versions`, `commercial_approvals`, `activity_types`, `activity_outcomes`, `activities`, `follow_ups`. | RLS enabled on 4 tables; `SELECT` policies on `opportunities` & `follow_ups` only; **0 policies on `proposals` & `activities`**; **RLS NOT enabled on 6 tables** (`proposal_versions`, `commercial_approvals`, etc.). | None. | Repeatable (`IF NOT EXISTS`) | None (`thrive` only). | `DROP TABLE` in reverse FK order. |
| **005** `m4_training_and_project_bd` | Tables: `training_programmes`, `training_opportunity_details`, `training_proposal_details`, `project_categories`, `project_services`, `project_opportunity_details`, `project_proposal_details`, `project_opportunity_partners`. | RLS enabled on 4 tables; `SELECT` policies on 2 tables (`training_programmes`, `project_services`); **0 policies on `*_opportunity_details`**; **RLS NOT enabled on 4 tables**. | None. | Repeatable (`IF NOT EXISTS`) | None (`thrive` only). | `DROP TABLE` in reverse FK order. |
| **006** `m5_marketing_email_comms` | Tables: `marketing_channels`, `campaigns`, `email_accounts`, `email_messages`, `email_templates`, `email_consent_records`, `email_suppression_list`, `whatsapp_templates`, `telegram_link_tokens`, `telegram_user_connections`. | RLS enabled on 3 tables (`email_accounts`, `email_messages`, `telegram_user_connections`); **RLS NOT enabled on 7 tables** (`campaigns`, `email_templates`, `email_suppression_list`, etc.). | None. | Repeatable (`IF NOT EXISTS`) | None (`thrive` only). | `DROP TABLE` in reverse FK order. |
| **007** `m6_creative_and_landing_pages` | Tables: `creative_assets`, `creative_designs`, `landing_pages`, `landing_page_versions`, `landing_page_submissions`. | RLS enabled on 3 tables; `SELECT` policies on `creative_designs` & `landing_pages`; **0 policies on `landing_page_submissions`**; **RLS NOT enabled on `creative_assets` & `landing_page_versions`**. | None. | Repeatable (`IF NOT EXISTS`) | None (`thrive` only). | `DROP TABLE` in reverse FK order. |
| **008** `m7_social_ads_and_miniapp` | Tables: `social_platform_accounts`, `social_content_posts`, `advertising_campaigns`, `advertising_performance_snapshots`. | RLS enabled on 2 tables; `SELECT` policy on `social_content_posts` only; **0 policies on `advertising_campaigns`**; **RLS NOT enabled on 2 tables**. | None. | Repeatable (`IF NOT EXISTS`) | None (`thrive` only). | `DROP TABLE` in reverse FK order. |
| **seed.sql** | Inserts 6 `thrive.roles` and 10 `thrive.permissions`. | N/A | Uses `ON CONFLICT (code) DO NOTHING`. | **Repeatable** | None (`thrive` only). | `DELETE FROM thrive.roles / permissions` (only before users exist). |

---

## 2. Critical Blocking Findings Before Hosted Execution

1. **Missing `INSERT` / `UPDATE` RLS Policies & Unprotected Tables (`003`–`008`):** Because BFF routes use `createServerSupabaseClient()` (user JWT), authenticated `POST`/`PATCH` requests to `organisations`, `contacts`, `leads`, `opportunities`, `proposals`, `follow_ups`, `campaigns`, `email_templates`, `creative_designs`, `landing_pages`, etc. will be **denied by PostgreSQL RLS** until `INSERT`/`UPDATE` policies and table-level `GRANT`s are added in a follow-up RLS migration.
2. **Code-to-Schema Column/Table Mismatches (7 BFF Routes):**
   - `departments` (`003` has `normalised_name`, `status`, `notes`; BFF queries `head_name`, `email`).
   - `activities` (`004` has `title`, `activity_type_id`, `planned_at`; BFF queries `activity_type`, `subject`, `occurred_at`).
   - `project_services` (`005` requires `category_id` FK; BFF omits `category_id`).
   - `email_templates` (`006` has `category`, `design_json`, `compiled_html`; BFF queries `subject`, `mjml_source`).
   - `email_messages` (`006` has `account_id`, `owner_user_id`, `provider_message_id`, `provider_thread_id`, `folder`, `to_emails`, `snippet`, `sent_at`; BFF queries `direction`, `to_email`, `body_text`, `contact_id`, `owner_id`).
   - `creative_designs` (`007` has `preset_type`, `width_px`, `height_px`, `design_json`; BFF queries `category`, `canvas_json`).
   - `landing_pages` (`007` normalises HTML into `landing_page_versions`; BFF queries `version`, `html_content`, `form_enabled` on `landing_pages`).
   - `social_content_posts` (`008` table name is `social_content_posts` with `planned_at`; BFF queries `social_posts` with `scheduled_for`).
3. **Trigger Idempotency (`001`, `003`):** Add `DROP TRIGGER IF EXISTS` before `CREATE TRIGGER` statements.
4. **Shared Schema Risk on `DayFlow` (`001`):** Do not run `001` on `srlflfekiftfuteqegwf` without first running read-only inspection (`BEGIN READ ONLY`) or provisioning a dedicated Supabase project per `DEC-001`.

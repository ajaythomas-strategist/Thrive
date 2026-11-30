# THRIVE — SQL / BFF Schema Alignment Report

**Date:** 2026-11-28  
**Canonical Migrations:** `20261128000001` through `20261128000009` + `supabase/seed.sql`

---

## 1. Resolved Schema & BFF Alignments

| Module / Table | Previous Mismatch | Canonical Resolution Implemented |
| :--- | :--- | :--- |
| `001`, `003` Triggers | `CREATE TRIGGER` lacked `DROP TRIGGER IF EXISTS` | Added `DROP TRIGGER IF EXISTS` before `trg_shared_profiles_updated_at`, `trg_thrive_users_updated_at`, `trg_thrive_organisations_updated_at`. |
| `thrive.departments` | BFF queried `head_name`, `email` | Aligned `departments/route.ts` & `OrganisationsClient.tsx` to `name, normalised_name, status, notes, created_by`. |
| `thrive.activities` | BFF queried `activity_type, subject, occurred_at` | Aligned `activities/route.ts` to `title, activity_type_id` (via `activity_types` lookup), `business_division, planned_at, notes`. |
| `thrive.project_services` | `POST` omitted `category_id` FK | Aligned `project-bd/route.ts` to select/insert `category_id` from `project_categories`. |
| `thrive.email_templates` | BFF queried `subject, mjml_source` | Aligned `email-templates/route.ts` to store `{ subject, mjmlSource }` in `design_json` and read/write `category, editor_mode, compiled_html`. |
| `thrive.email_messages` | BFF queried `direction, to_email, body_text, owner_id` | Aligned `inbox/route.ts` to `account_id, owner_user_id, folder, from_email, to_emails, subject, snippet, sent_at` + suppression check. |
| `thrive.creative_designs` | BFF queried `category, canvas_json` | Aligned `creatives/route.ts` to `title, preset_type, width_px, height_px, design_json, status, owner_id`. |
| `thrive.landing_pages` & `_versions` | BFF queried `version, html_content` on `landing_pages` | Aligned `landing-pages/route.ts` to join `landing_page_versions` (`version_number, html_source`) and `landing_page_submissions` (`raw_payload_json`). |
| `thrive.social_content_posts` & `advertising_campaigns` | BFF queried `social_posts.scheduled_for` | Aligned `social-ads/route.ts` to `social_content_posts` (`planned_at`) and `advertising_campaigns` (`planned_budget`). |
| `thrive.lead_sources` & `opportunity_lost_reasons` | Non-E2E `GET` returned empty lookup arrays | `leads/route.ts` and `opportunities/route.ts` now query `lead_sources` and `opportunity_lost_reasons`; `seed.sql` seeds all reference lookups. |

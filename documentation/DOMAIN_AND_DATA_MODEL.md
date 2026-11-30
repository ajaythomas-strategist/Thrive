# THRIVE — Domain & Data Model & Schema Reference

Canonical schema definitions live in `supabase/migrations/20261128000001` through `20261128000009` and `supabase/seed.sql`.
- **Schemas:** `thrive` (all business tables), `shared` (`shared.profiles`), `task_management` (reserved for separate Task Management app).
- **Primary Entities:** `users`, `roles`, `permissions`, `organisations`, `departments`, `contacts`, `leads`, `opportunities`, `proposals`, `proposal_versions`, `commercial_approvals`, `activities`, `follow_ups`, `training_programmes`, `project_services`, `campaigns`, `email_accounts`, `email_messages`, `email_templates`, `email_suppression_list`, `creative_designs`, `landing_pages`, `landing_page_versions`, `landing_page_submissions`, `social_content_posts`, `advertising_campaigns`, `audit_logs`.
- **Table-Level RLS & Privileges:** See [THRIVE_RLS_ACCESS_MATRIX.md](file:///Users/apple/Downloads/Antigravity/KVJ%20Thrive/documentation/THRIVE_RLS_ACCESS_MATRIX.md).

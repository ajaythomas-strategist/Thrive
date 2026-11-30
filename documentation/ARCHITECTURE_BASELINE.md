# THRIVE — Architecture Baseline & DDD Boundaries

- **Pattern:** Modular Monolith (Next.js 15 App Router + TypeScript BFF) with schema-separated PostgreSQL (`thrive`, `shared`, `task_management`).
- **Bounded Contexts (DDD):**
  1. **Identity & Access:** `users`, `roles`, `permissions`, `user_roles`, `shared.profiles`, `audit_logs`.
  2. **CRM:** `organisations`, `departments`, `contacts`, `lead_sources`.
  3. **Leads:** `leads`, `lead_assignment_history` (immutable `original_lead_source_id`, 7-day stale detection).
  4. **Sales & Proposals:** `opportunities` (9 stages), `proposals`, `proposal_versions`, `commercial_approvals`.
  5. **Training BD & Project BD:** Strictly isolated catalogues and opportunity detail extensions (`training_*`, `project_*`).
  6. **Activities & Follow-ups:** `activities`, `follow_ups` (dynamic overdue calculation).
  7. **Marketing & Studios:** `campaigns`, `email_templates`, `creative_designs`, `landing_pages`, `landing_page_versions`, `social_content_posts`, `advertising_campaigns`.
  8. **Communications:** `email_accounts`, `email_messages` (strictly owner-only), `email_suppression_list`, `telegram_user_connections`.
  9. **Analytics:** Read-only 5-tier revenue aggregation (`computeRevenueSummary`).

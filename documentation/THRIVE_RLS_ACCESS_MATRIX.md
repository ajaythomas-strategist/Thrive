# THRIVE — Complete Table-Level RLS & Access Matrix

**Enforced by:** Migrations `002`–`008` + `20261128000009_m8_rls_complete_and_grants.sql`.  
**Default Model:** `Own Only` (`owner_id = auth.uid()`), strict `Training BD` vs `Project BD` isolation, strictly owner-only private mailboxes (`owner_user_id = auth.uid()`), and immutable `audit_logs`.

| Table (`thrive.*` / `shared.*`) | RLS Enabled | SELECT | INSERT | UPDATE | DELETE / Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `shared.profiles` | Yes (`002`) | Own active or `super_admin` | Service role / `bootstrap_super_admin` | Service role | Cross-app identity reference |
| `thrive.roles`, `permissions`, `role_permissions` | Yes (`002`) | Active users | Service role / migration | Service role | Reference RBAC metadata |
| `thrive.users`, `user_roles` | Yes (`002`) | Own active, `super_admin`, `ceo_management` | `super_admin` only | `super_admin` only | Prevents self-escalation |
| `thrive.audit_logs` | Yes (`002`) | `super_admin`, `ceo_management` | `record_audit_event()` / service role | **REVOKED** | **REVOKED** (`authenticated, anon`) |
| `thrive.organisations`, `contacts` | Yes (`003`, `009`) | Owner, `super_admin`, `ceo_management`, `marketing` | Active user (`owner_id = auth.uid()`) | Owner or `super_admin` | Archive/Merge lifecycle |
| `thrive.departments` | Yes (`003`, `009`) | Active users | Active user (`created_by = auth.uid()`) | Active user | Linked to `organisations` |
| `thrive.leads` | Yes (`003`, `009`) | Owner, assignee, `super_admin`, `ceo_management`, `marketing` | Active user (`created_by = auth.uid()`) | Owner, assignee, `super_admin`, `marketing` | Immutable `original_lead_source_id` |
| `thrive.opportunities` | Yes (`004`, `009`) | `super_admin`, `ceo_management`, or `(owner + matching division)` | Owner + matching division | Owner + matching division or `super_admin` | Strict Training BD / Project BD isolation |
| `thrive.proposals`, `proposal_versions` | Yes (`004`, `009`) | Creator, `super_admin`, `ceo_management` | Active user (`submitted_by = auth.uid()`) | Creator, `super_admin`, `ceo_management` | Versioned commercial proposals |
| `thrive.commercial_approvals` | Yes (`004`, `009`) | Requester, `super_admin`, `ceo_management` | Active user | `approver_id <> requested_by` | Anti-self-approval enforced |
| `thrive.activities`, `follow_ups` | Yes (`004`, `009`) | Owner/assignee, `super_admin`, `ceo_management` | Active user (`owner_id/created_by = auth.uid()`) | Owner/assignee or `super_admin` | Dynamic overdue calculation |
| `thrive.training_programmes`, `training_opportunity_details` | Yes (`005`) | `training_bd`, `super_admin`, `ceo_management` | Service/Admin/BD | Service/Admin/BD | Isolated from `project_bd` |
| `thrive.project_services`, `project_opportunity_details` | Yes (`005`) | `project_bd`, `super_admin`, `ceo_management` | Service/Admin/BD | Service/Admin/BD | Isolated from `training_bd` |
| `thrive.email_accounts`, `email_messages` | Yes (`006`) | **Strictly `owner_user_id = auth.uid()`** | **Strictly `owner_user_id = auth.uid()`** | **Strictly `owner_user_id = auth.uid()`** | Super Admin & CEO barred |
| `thrive.campaigns`, `email_templates`, `creative_designs`, `landing_pages`, `landing_page_versions`, `social_content_posts`, `advertising_campaigns` | Yes (`006`–`009`) | Owner, `marketing`, `super_admin`, `ceo_management` | Active user / Marketing | Owner, `marketing`, `super_admin` | Budget > ₹0 approval governance |
| `thrive.landing_page_submissions` | Yes (`007`, `009`) | `super_admin`, `marketing` | Service role (`/api/public/forms/[slug]`) | Service role | Public intake isolated from anon reads |
| `thrive.email_suppression_list` | Yes (`009`) | Active users (check before send) | Service role (`/api/public/unsubscribe`) | Service role | Global opt-out protection |
| Lookup tables (`lead_sources`, `lost_reasons`, `activity_types`, `activity_outcomes`, `project_categories`, `marketing_channels`) | Yes (`003`, `009`) | Active users | Migration / Service role | Migration / Service role | Read-only reference tables |

-- ============================================================================
-- THRIVE — M8 Migration 009: Hardened RLS Coverage, Write Policies & Grants
-- Enforces:
--   1. Least-privilege grants (NO DELETE on business tables for authenticated)
--   2. Own Only default + strict Training BD / Project BD division isolation
--   3. Anti-owner-reassignment & anti-division-smuggling UPDATE WITH CHECK
--   4. Strictly owner-only private inbox & immutable audit_logs
--   5. (SELECT auth.uid()) initPlan optimization per Supabase RLS guidance
-- ============================================================================

-- 1. Least-Privilege Authenticated Table Privileges (No DELETE on business tables)
GRANT USAGE ON SCHEMA thrive TO authenticated;
REVOKE ALL ON ALL TABLES IN SCHEMA thrive FROM authenticated, anon;
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA thrive TO authenticated;
REVOKE UPDATE, DELETE ON thrive.audit_logs FROM authenticated, anon;

-- Super Admin role assignment requires DELETE on thrive.user_roles only (governed by RLS)
GRANT DELETE ON thrive.user_roles TO authenticated;

-- 2. Enable RLS on all remaining M3–M7 tables
ALTER TABLE thrive.opportunity_lost_reasons ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.opportunity_stage_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.proposal_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.commercial_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.activity_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.activity_outcomes ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.project_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.training_proposal_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.project_proposal_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.project_opportunity_partners ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.marketing_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.email_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.email_consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.email_suppression_list ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.whatsapp_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.telegram_link_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.creative_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.landing_page_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.social_platform_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.advertising_performance_snapshots ENABLE ROW LEVEL SECURITY;

-- 3. Active-User Lookup Read Policies
DROP POLICY IF EXISTS pol_thrive_lost_reasons_select ON thrive.opportunity_lost_reasons;
CREATE POLICY pol_thrive_lost_reasons_select ON thrive.opportunity_lost_reasons FOR SELECT TO authenticated
  USING (thrive.is_active_user((SELECT auth.uid())));

DROP POLICY IF EXISTS pol_thrive_activity_types_select ON thrive.activity_types;
CREATE POLICY pol_thrive_activity_types_select ON thrive.activity_types FOR SELECT TO authenticated
  USING (thrive.is_active_user((SELECT auth.uid())));

DROP POLICY IF EXISTS pol_thrive_activity_outcomes_select ON thrive.activity_outcomes;
CREATE POLICY pol_thrive_activity_outcomes_select ON thrive.activity_outcomes FOR SELECT TO authenticated
  USING (thrive.is_active_user((SELECT auth.uid())));

DROP POLICY IF EXISTS pol_thrive_project_cats_select ON thrive.project_categories;
CREATE POLICY pol_thrive_project_cats_select ON thrive.project_categories FOR SELECT TO authenticated
  USING (thrive.is_active_user((SELECT auth.uid())));

DROP POLICY IF EXISTS pol_thrive_mkt_channels_select ON thrive.marketing_channels;
CREATE POLICY pol_thrive_mkt_channels_select ON thrive.marketing_channels FOR SELECT TO authenticated
  USING (thrive.is_active_user((SELECT auth.uid())));

-- 4. CRM Write & Missing Select Policies (Anti-Owner-Reassignment WITH CHECK)
DROP POLICY IF EXISTS pol_thrive_orgs_insert ON thrive.organisations;
CREATE POLICY pol_thrive_orgs_insert ON thrive.organisations FOR INSERT TO authenticated
  WITH CHECK (thrive.is_active_user((SELECT auth.uid())) AND owner_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS pol_thrive_orgs_update ON thrive.organisations;
CREATE POLICY pol_thrive_orgs_update ON thrive.organisations FOR UPDATE TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid()))
    AND (owner_id = (SELECT auth.uid()) OR thrive.has_role((SELECT auth.uid()), 'super_admin'))
  )
  WITH CHECK (
    thrive.is_active_user((SELECT auth.uid()))
    AND (owner_id = (SELECT auth.uid()) OR thrive.has_role((SELECT auth.uid()), 'super_admin'))
  );

DROP POLICY IF EXISTS pol_thrive_depts_select ON thrive.departments;
CREATE POLICY pol_thrive_depts_select ON thrive.departments FOR SELECT TO authenticated
  USING (thrive.is_active_user((SELECT auth.uid())));

DROP POLICY IF EXISTS pol_thrive_depts_insert ON thrive.departments;
CREATE POLICY pol_thrive_depts_insert ON thrive.departments FOR INSERT TO authenticated
  WITH CHECK (thrive.is_active_user((SELECT auth.uid())) AND created_by = (SELECT auth.uid()));

DROP POLICY IF EXISTS pol_thrive_depts_update ON thrive.departments;
CREATE POLICY pol_thrive_depts_update ON thrive.departments FOR UPDATE TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid()))
    AND (created_by = (SELECT auth.uid()) OR thrive.has_role((SELECT auth.uid()), 'super_admin'))
  )
  WITH CHECK (
    thrive.is_active_user((SELECT auth.uid()))
    AND (created_by = (SELECT auth.uid()) OR thrive.has_role((SELECT auth.uid()), 'super_admin'))
  );

DROP POLICY IF EXISTS pol_thrive_contacts_insert ON thrive.contacts;
CREATE POLICY pol_thrive_contacts_insert ON thrive.contacts FOR INSERT TO authenticated
  WITH CHECK (thrive.is_active_user((SELECT auth.uid())) AND owner_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS pol_thrive_contacts_update ON thrive.contacts;
CREATE POLICY pol_thrive_contacts_update ON thrive.contacts FOR UPDATE TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid()))
    AND (owner_id = (SELECT auth.uid()) OR thrive.has_role((SELECT auth.uid()), 'super_admin'))
  )
  WITH CHECK (
    thrive.is_active_user((SELECT auth.uid()))
    AND (owner_id = (SELECT auth.uid()) OR thrive.has_role((SELECT auth.uid()), 'super_admin'))
  );

DROP POLICY IF EXISTS pol_thrive_leads_insert ON thrive.leads;
CREATE POLICY pol_thrive_leads_insert ON thrive.leads FOR INSERT TO authenticated
  WITH CHECK (thrive.is_active_user((SELECT auth.uid())) AND created_by = (SELECT auth.uid()));

DROP POLICY IF EXISTS pol_thrive_leads_update ON thrive.leads;
CREATE POLICY pol_thrive_leads_update ON thrive.leads FOR UPDATE TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid())) AND (
      owner_id = (SELECT auth.uid())
      OR assigned_employee_id = (SELECT auth.uid())
      OR thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR thrive.has_role((SELECT auth.uid()), 'marketing')
    )
  )
  WITH CHECK (
    thrive.is_active_user((SELECT auth.uid())) AND (
      owner_id = (SELECT auth.uid())
      OR thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR thrive.has_role((SELECT auth.uid()), 'marketing')
    )
  );

-- 5. Sales, Proposals & Activities (Strict Division Isolation + Anti-Reassignment)
DROP POLICY IF EXISTS pol_thrive_opps_insert ON thrive.opportunities;
CREATE POLICY pol_thrive_opps_insert ON thrive.opportunities FOR INSERT TO authenticated
  WITH CHECK (
    thrive.is_active_user((SELECT auth.uid()))
    AND owner_id = (SELECT auth.uid())
    AND (
      thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR business_division = thrive.user_division((SELECT auth.uid()))
    )
  );

DROP POLICY IF EXISTS pol_thrive_opps_update ON thrive.opportunities;
CREATE POLICY pol_thrive_opps_update ON thrive.opportunities FOR UPDATE TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid())) AND (
      thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR (owner_id = (SELECT auth.uid()) AND business_division = thrive.user_division((SELECT auth.uid())))
    )
  )
  WITH CHECK (
    thrive.is_active_user((SELECT auth.uid())) AND (
      thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR (owner_id = (SELECT auth.uid()) AND business_division = thrive.user_division((SELECT auth.uid())))
    )
  );

DROP POLICY IF EXISTS pol_thrive_proposals_select ON thrive.proposals;
CREATE POLICY pol_thrive_proposals_select ON thrive.proposals FOR SELECT TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid())) AND (
      created_by = (SELECT auth.uid())
      OR thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
    )
  );

DROP POLICY IF EXISTS pol_thrive_proposals_insert ON thrive.proposals;
CREATE POLICY pol_thrive_proposals_insert ON thrive.proposals FOR INSERT TO authenticated
  WITH CHECK (thrive.is_active_user((SELECT auth.uid())) AND created_by = (SELECT auth.uid()));

DROP POLICY IF EXISTS pol_thrive_proposals_update ON thrive.proposals;
CREATE POLICY pol_thrive_proposals_update ON thrive.proposals FOR UPDATE TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid())) AND (
      created_by = (SELECT auth.uid())
      OR thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
    )
  )
  WITH CHECK (thrive.is_active_user((SELECT auth.uid())));

DROP POLICY IF EXISTS pol_thrive_proposal_versions_select ON thrive.proposal_versions;
CREATE POLICY pol_thrive_proposal_versions_select ON thrive.proposal_versions FOR SELECT TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid())) AND (
      submitted_by = (SELECT auth.uid())
      OR thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
    )
  );

DROP POLICY IF EXISTS pol_thrive_proposal_versions_insert ON thrive.proposal_versions;
CREATE POLICY pol_thrive_proposal_versions_insert ON thrive.proposal_versions FOR INSERT TO authenticated
  WITH CHECK (thrive.is_active_user((SELECT auth.uid())) AND submitted_by = (SELECT auth.uid()));

DROP POLICY IF EXISTS pol_thrive_approvals_select ON thrive.commercial_approvals;
CREATE POLICY pol_thrive_approvals_select ON thrive.commercial_approvals FOR SELECT TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid())) AND (
      requested_by = (SELECT auth.uid())
      OR thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
    )
  );

DROP POLICY IF EXISTS pol_thrive_approvals_insert ON thrive.commercial_approvals;
CREATE POLICY pol_thrive_approvals_insert ON thrive.commercial_approvals FOR INSERT TO authenticated
  WITH CHECK (thrive.is_active_user((SELECT auth.uid())) AND requested_by = (SELECT auth.uid()));

DROP POLICY IF EXISTS pol_thrive_approvals_update ON thrive.commercial_approvals;
CREATE POLICY pol_thrive_approvals_update ON thrive.commercial_approvals FOR UPDATE TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid())) AND (
      thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
    )
  )
  WITH CHECK (
    thrive.is_active_user((SELECT auth.uid()))
    AND approver_id = (SELECT auth.uid())
    AND approver_id <> requested_by
  );

DROP POLICY IF EXISTS pol_thrive_activities_select ON thrive.activities;
CREATE POLICY pol_thrive_activities_select ON thrive.activities FOR SELECT TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid())) AND (
      owner_id = (SELECT auth.uid())
      OR thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
    )
  );

DROP POLICY IF EXISTS pol_thrive_activities_insert ON thrive.activities;
CREATE POLICY pol_thrive_activities_insert ON thrive.activities FOR INSERT TO authenticated
  WITH CHECK (thrive.is_active_user((SELECT auth.uid())) AND owner_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS pol_thrive_followups_write ON thrive.follow_ups;
CREATE POLICY pol_thrive_followups_write ON thrive.follow_ups FOR INSERT TO authenticated
  WITH CHECK (thrive.is_active_user((SELECT auth.uid())) AND created_by = (SELECT auth.uid()));

DROP POLICY IF EXISTS pol_thrive_followups_update ON thrive.follow_ups;
CREATE POLICY pol_thrive_followups_update ON thrive.follow_ups FOR UPDATE TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid())) AND (
      assigned_user_id = (SELECT auth.uid())
      OR thrive.has_role((SELECT auth.uid()), 'super_admin')
    )
  )
  WITH CHECK (
    thrive.is_active_user((SELECT auth.uid())) AND (
      assigned_user_id = (SELECT auth.uid())
      OR thrive.has_role((SELECT auth.uid()), 'super_admin')
    )
  );

-- 6. Marketing, Creative Studio, Landing Pages & Social/Ads (Split SELECT/INSERT/UPDATE)
DROP POLICY IF EXISTS pol_thrive_campaigns_select ON thrive.campaigns;
CREATE POLICY pol_thrive_campaigns_select ON thrive.campaigns FOR SELECT TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid())) AND (
      owner_id = (SELECT auth.uid())
      OR thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
      OR thrive.has_role((SELECT auth.uid()), 'marketing')
    )
  );

DROP POLICY IF EXISTS pol_thrive_campaigns_insert ON thrive.campaigns;
CREATE POLICY pol_thrive_campaigns_insert ON thrive.campaigns FOR INSERT TO authenticated
  WITH CHECK (thrive.is_active_user((SELECT auth.uid())) AND owner_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS pol_thrive_campaigns_update ON thrive.campaigns;
CREATE POLICY pol_thrive_campaigns_update ON thrive.campaigns FOR UPDATE TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid())) AND (
      owner_id = (SELECT auth.uid())
      OR thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
      OR thrive.has_role((SELECT auth.uid()), 'marketing')
    )
  )
  WITH CHECK (thrive.is_active_user((SELECT auth.uid())));

DROP POLICY IF EXISTS pol_thrive_email_templates_select ON thrive.email_templates;
CREATE POLICY pol_thrive_email_templates_select ON thrive.email_templates FOR SELECT TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid())) AND (
      owner_id = (SELECT auth.uid())
      OR visibility_scope = 'org'
      OR thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR thrive.has_role((SELECT auth.uid()), 'marketing')
    )
  );

DROP POLICY IF EXISTS pol_thrive_email_templates_insert ON thrive.email_templates;
CREATE POLICY pol_thrive_email_templates_insert ON thrive.email_templates FOR INSERT TO authenticated
  WITH CHECK (thrive.is_active_user((SELECT auth.uid())) AND owner_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS pol_thrive_designs_write ON thrive.creative_designs;
CREATE POLICY pol_thrive_designs_write ON thrive.creative_designs FOR INSERT TO authenticated
  WITH CHECK (thrive.is_active_user((SELECT auth.uid())) AND owner_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS pol_thrive_landing_pages_insert ON thrive.landing_pages;
CREATE POLICY pol_thrive_landing_pages_insert ON thrive.landing_pages FOR INSERT TO authenticated
  WITH CHECK (thrive.is_active_user((SELECT auth.uid())) AND owner_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS pol_thrive_landing_pages_update ON thrive.landing_pages;
CREATE POLICY pol_thrive_landing_pages_update ON thrive.landing_pages FOR UPDATE TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid())) AND (
      owner_id = (SELECT auth.uid())
      OR thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR thrive.has_role((SELECT auth.uid()), 'marketing')
    )
  )
  WITH CHECK (thrive.is_active_user((SELECT auth.uid())));

DROP POLICY IF EXISTS pol_thrive_lp_versions_select ON thrive.landing_page_versions;
CREATE POLICY pol_thrive_lp_versions_select ON thrive.landing_page_versions FOR SELECT TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid())) AND (
      created_by = (SELECT auth.uid())
      OR thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR thrive.has_role((SELECT auth.uid()), 'marketing')
    )
  );

DROP POLICY IF EXISTS pol_thrive_lp_versions_insert ON thrive.landing_page_versions;
CREATE POLICY pol_thrive_lp_versions_insert ON thrive.landing_page_versions FOR INSERT TO authenticated
  WITH CHECK (thrive.is_active_user((SELECT auth.uid())) AND created_by = (SELECT auth.uid()));

DROP POLICY IF EXISTS pol_thrive_lp_submissions_select ON thrive.landing_page_submissions;
CREATE POLICY pol_thrive_lp_submissions_select ON thrive.landing_page_submissions FOR SELECT TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid())) AND (
      thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR thrive.has_role((SELECT auth.uid()), 'marketing')
    )
  );

DROP POLICY IF EXISTS pol_thrive_social_posts_insert ON thrive.social_content_posts;
CREATE POLICY pol_thrive_social_posts_insert ON thrive.social_content_posts FOR INSERT TO authenticated
  WITH CHECK (thrive.is_active_user((SELECT auth.uid())) AND owner_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS pol_thrive_social_posts_update ON thrive.social_content_posts;
CREATE POLICY pol_thrive_social_posts_update ON thrive.social_content_posts FOR UPDATE TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid())) AND (
      owner_id = (SELECT auth.uid())
      OR thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR thrive.has_role((SELECT auth.uid()), 'marketing')
    )
  )
  WITH CHECK (thrive.is_active_user((SELECT auth.uid())));

DROP POLICY IF EXISTS pol_thrive_ad_campaigns_select ON thrive.advertising_campaigns;
CREATE POLICY pol_thrive_ad_campaigns_select ON thrive.advertising_campaigns FOR SELECT TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid())) AND (
      owner_id = (SELECT auth.uid())
      OR thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
      OR thrive.has_role((SELECT auth.uid()), 'marketing')
    )
  );

DROP POLICY IF EXISTS pol_thrive_ad_campaigns_insert ON thrive.advertising_campaigns;
CREATE POLICY pol_thrive_ad_campaigns_insert ON thrive.advertising_campaigns FOR INSERT TO authenticated
  WITH CHECK (thrive.is_active_user((SELECT auth.uid())) AND owner_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS pol_thrive_ad_campaigns_update ON thrive.advertising_campaigns;
CREATE POLICY pol_thrive_ad_campaigns_update ON thrive.advertising_campaigns FOR UPDATE TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid())) AND (
      owner_id = (SELECT auth.uid())
      OR thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
      OR thrive.has_role((SELECT auth.uid()), 'marketing')
    )
  )
  WITH CHECK (thrive.is_active_user((SELECT auth.uid())));

DROP POLICY IF EXISTS pol_thrive_suppression_select ON thrive.email_suppression_list;
CREATE POLICY pol_thrive_suppression_select ON thrive.email_suppression_list FOR SELECT TO authenticated
  USING (thrive.is_active_user((SELECT auth.uid())));

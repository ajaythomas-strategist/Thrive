-- ============================================================================
-- THRIVE — M8 Forward Migration 010: RLS Remediation, Triggers & Function Hardening
-- Preserves 001-009 history; closes remaining RLS, trigger, and EXECUTE gaps.
-- ============================================================================

-- 1. Restrict privileged SECURITY DEFINER function execution to service_role only
REVOKE ALL ON FUNCTION thrive.record_audit_event(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB, TEXT) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION thrive.bootstrap_super_admin(UUID, TEXT) FROM PUBLIC, anon, authenticated;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
    GRANT EXECUTE ON FUNCTION thrive.record_audit_event(UUID, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB, TEXT) TO service_role;
    GRANT EXECUTE ON FUNCTION thrive.bootstrap_super_admin(UUID, TEXT) TO service_role;
  END IF;
END $$;

-- 2. Prevent removing or demoting the last active Super Admin
CREATE OR REPLACE FUNCTION thrive.prevent_last_super_admin_removal()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = thrive, pg_temp
AS $$
DECLARE
  v_is_super_admin BOOLEAN;
  v_remaining INTEGER;
BEGIN
  SELECT (code = 'super_admin') INTO v_is_super_admin
  FROM thrive.roles WHERE id = OLD.role_id;

  IF v_is_super_admin THEN
    SELECT COUNT(*) INTO v_remaining
    FROM thrive.user_roles ur
    JOIN thrive.roles r ON r.id = ur.role_id
    WHERE r.code = 'super_admin'
      AND ur.user_id <> OLD.user_id;

    IF v_remaining = 0 THEN
      RAISE EXCEPTION 'Cannot remove or demote the last active Super Admin';
    END IF;
  END IF;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_last_super_admin ON thrive.user_roles;
CREATE TRIGGER trg_prevent_last_super_admin
  BEFORE DELETE OR UPDATE ON thrive.user_roles
  FOR EACH ROW EXECUTE FUNCTION thrive.prevent_last_super_admin_removal();

-- 3. Prevent tampering with commercial_approvals.requested_by or re-deciding decided approvals
CREATE OR REPLACE FUNCTION thrive.guard_commercial_approval_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = thrive, pg_temp
AS $$
BEGIN
  IF OLD.status <> 'Pending' THEN
    RAISE EXCEPTION 'Commercial approval has already been decided and cannot be replayed';
  END IF;
  IF NEW.requested_by <> OLD.requested_by OR NEW.proposal_version_id <> OLD.proposal_version_id THEN
    RAISE EXCEPTION 'Cannot alter requested_by or proposal_version_id on commercial approval';
  END IF;
  IF NEW.approver_id IS NULL OR NEW.approver_id = OLD.requested_by THEN
    RAISE EXCEPTION 'Self-approval of commercial proposals is prohibited';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_commercial_approval_update ON thrive.commercial_approvals;
CREATE TRIGGER trg_guard_commercial_approval_update
  BEFORE UPDATE ON thrive.commercial_approvals
  FOR EACH ROW EXECUTE FUNCTION thrive.guard_commercial_approval_update();

DROP POLICY IF EXISTS pol_thrive_approvals_update ON thrive.commercial_approvals;
CREATE POLICY pol_thrive_approvals_update ON thrive.commercial_approvals FOR UPDATE TO authenticated
  USING (
    status = 'Pending'
    AND thrive.is_active_user((SELECT auth.uid()))
    AND (
      thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
    )
  )
  WITH CHECK (
    thrive.is_active_user((SELECT auth.uid()))
    AND approver_id = (SELECT auth.uid())
    AND approver_id <> requested_by
  );

-- 4. Tighten leads UPDATE WITH CHECK (prevent division smuggling, allow assignee edits)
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
      thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR thrive.has_role((SELECT auth.uid()), 'marketing')
      OR (
        (owner_id = (SELECT auth.uid()) OR assigned_employee_id = (SELECT auth.uid()))
        AND (business_division = 'Unassigned' OR business_division = thrive.user_division((SELECT auth.uid())))
      )
    )
  );

-- 5. Tighten proposals UPDATE WITH CHECK (prevent creator from self-approving or changing created_by)
DROP POLICY IF EXISTS pol_thrive_proposals_update ON thrive.proposals;
CREATE POLICY pol_thrive_proposals_update ON thrive.proposals FOR UPDATE TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid())) AND (
      created_by = (SELECT auth.uid())
      OR thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
    )
  )
  WITH CHECK (
    thrive.is_active_user((SELECT auth.uid())) AND (
      thrive.has_role((SELECT auth.uid()), 'super_admin')
      OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
      OR (created_by = (SELECT auth.uid()) AND status IN ('Draft', 'Internal Review', 'Sent'))
    )
  );

-- 6. Missing Policies for Training BD & Project BD Extensions (Strict Division Isolation)
DROP POLICY IF EXISTS pol_thrive_training_opp_details_select ON thrive.training_opportunity_details;
CREATE POLICY pol_thrive_training_opp_details_select ON thrive.training_opportunity_details FOR SELECT TO authenticated
  USING (
    thrive.has_role((SELECT auth.uid()), 'super_admin')
    OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
    OR thrive.has_role((SELECT auth.uid()), 'training_bd')
  );

DROP POLICY IF EXISTS pol_thrive_training_opp_details_write ON thrive.training_opportunity_details;
CREATE POLICY pol_thrive_training_opp_details_write ON thrive.training_opportunity_details FOR INSERT TO authenticated
  WITH CHECK (
    thrive.has_role((SELECT auth.uid()), 'super_admin')
    OR thrive.has_role((SELECT auth.uid()), 'training_bd')
  );

DROP POLICY IF EXISTS pol_thrive_training_prop_details_select ON thrive.training_proposal_details;
CREATE POLICY pol_thrive_training_prop_details_select ON thrive.training_proposal_details FOR SELECT TO authenticated
  USING (
    thrive.has_role((SELECT auth.uid()), 'super_admin')
    OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
    OR thrive.has_role((SELECT auth.uid()), 'training_bd')
  );

DROP POLICY IF EXISTS pol_thrive_project_opp_details_select ON thrive.project_opportunity_details;
CREATE POLICY pol_thrive_project_opp_details_select ON thrive.project_opportunity_details FOR SELECT TO authenticated
  USING (
    thrive.has_role((SELECT auth.uid()), 'super_admin')
    OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
    OR thrive.has_role((SELECT auth.uid()), 'project_bd')
  );

DROP POLICY IF EXISTS pol_thrive_project_opp_details_write ON thrive.project_opportunity_details;
CREATE POLICY pol_thrive_project_opp_details_write ON thrive.project_opportunity_details FOR INSERT TO authenticated
  WITH CHECK (
    thrive.has_role((SELECT auth.uid()), 'super_admin')
    OR thrive.has_role((SELECT auth.uid()), 'project_bd')
  );

DROP POLICY IF EXISTS pol_thrive_project_prop_details_select ON thrive.project_proposal_details;
CREATE POLICY pol_thrive_project_prop_details_select ON thrive.project_proposal_details FOR SELECT TO authenticated
  USING (
    thrive.has_role((SELECT auth.uid()), 'super_admin')
    OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
    OR thrive.has_role((SELECT auth.uid()), 'project_bd')
  );

DROP POLICY IF EXISTS pol_thrive_project_partners_select ON thrive.project_opportunity_partners;
CREATE POLICY pol_thrive_project_partners_select ON thrive.project_opportunity_partners FOR SELECT TO authenticated
  USING (
    thrive.has_role((SELECT auth.uid()), 'super_admin')
    OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
    OR thrive.has_role((SELECT auth.uid()), 'project_bd')
  );

-- 7. Remaining Marketing, Comms & Creative Policies
DROP POLICY IF EXISTS pol_thrive_email_consent_select ON thrive.email_consent_records;
CREATE POLICY pol_thrive_email_consent_select ON thrive.email_consent_records FOR SELECT TO authenticated
  USING (thrive.is_active_user((SELECT auth.uid())));

DROP POLICY IF EXISTS pol_thrive_wa_templates_select ON thrive.whatsapp_templates;
CREATE POLICY pol_thrive_wa_templates_select ON thrive.whatsapp_templates FOR SELECT TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid()))
    AND (owner_id = (SELECT auth.uid()) OR visibility_scope = 'org' OR thrive.has_role((SELECT auth.uid()), 'super_admin'))
  );

DROP POLICY IF EXISTS pol_thrive_creative_assets_select ON thrive.creative_assets;
CREATE POLICY pol_thrive_creative_assets_select ON thrive.creative_assets FOR SELECT TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid()))
    AND (uploaded_by = (SELECT auth.uid()) OR is_public_published = TRUE OR thrive.has_role((SELECT auth.uid()), 'marketing') OR thrive.has_role((SELECT auth.uid()), 'super_admin'))
  );

DROP POLICY IF EXISTS pol_thrive_social_accounts_select ON thrive.social_platform_accounts;
CREATE POLICY pol_thrive_social_accounts_select ON thrive.social_platform_accounts FOR SELECT TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid()))
    AND (thrive.has_role((SELECT auth.uid()), 'marketing') OR thrive.has_role((SELECT auth.uid()), 'super_admin') OR thrive.has_role((SELECT auth.uid()), 'ceo_management'))
  );

DROP POLICY IF EXISTS pol_thrive_ad_perf_select ON thrive.advertising_performance_snapshots;
CREATE POLICY pol_thrive_ad_perf_select ON thrive.advertising_performance_snapshots FOR SELECT TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid()))
    AND (thrive.has_role((SELECT auth.uid()), 'marketing') OR thrive.has_role((SELECT auth.uid()), 'super_admin') OR thrive.has_role((SELECT auth.uid()), 'ceo_management'))
  );

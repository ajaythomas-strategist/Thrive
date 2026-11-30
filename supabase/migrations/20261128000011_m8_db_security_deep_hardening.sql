-- ============================================================================
-- THRIVE — M8 Forward Migration 011: Deep RLS, Trigger & Immutability Hardening
-- Addresses:
--   1. Active Super Admin protection on both thrive.user_roles and thrive.users
--   2. Commercial approval approver_id spoofing & post-approval version lock
--   3. Proposal created_by immutability & locked proposal_versions protection
--   4. Record-level parent opportunity/division isolation on Training BD & Project BD extensions
--   5. Sequence grants for authenticated role
-- ============================================================================

-- 1. Sequence privileges
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA thrive TO authenticated;

-- 2. Active Super Admin protection (both user_roles and users status changes)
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
    JOIN thrive.users u ON u.id = ur.user_id
    WHERE r.code = 'super_admin'
      AND u.status = 'active'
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

CREATE OR REPLACE FUNCTION thrive.prevent_last_active_super_admin_deactivation()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = thrive, pg_temp
AS $$
DECLARE
  v_is_super_admin BOOLEAN;
  v_remaining INTEGER;
BEGIN
  IF OLD.status = 'active' AND NEW.status <> 'active' THEN
    SELECT EXISTS (
      SELECT 1
      FROM thrive.user_roles ur
      JOIN thrive.roles r ON r.id = ur.role_id
      WHERE ur.user_id = OLD.id AND r.code = 'super_admin'
    ) INTO v_is_super_admin;

    IF v_is_super_admin THEN
      SELECT COUNT(*) INTO v_remaining
      FROM thrive.user_roles ur
      JOIN thrive.roles r ON r.id = ur.role_id
      JOIN thrive.users u ON u.id = ur.user_id
      WHERE r.code = 'super_admin'
        AND u.status = 'active'
        AND u.id <> OLD.id;

      IF v_remaining = 0 THEN
        RAISE EXCEPTION 'Cannot deactivate or suspend the last active Super Admin';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_last_active_super_admin_deactivation ON thrive.users;
CREATE TRIGGER trg_prevent_last_active_super_admin_deactivation
  BEFORE UPDATE ON thrive.users
  FOR EACH ROW EXECUTE FUNCTION thrive.prevent_last_active_super_admin_deactivation();

-- 3. Strengthen commercial_approvals & lock approved proposal_versions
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
  IF auth.uid() IS NOT NULL AND NEW.approver_id <> auth.uid() THEN
    RAISE EXCEPTION 'approver_id must match authenticated user';
  END IF;
  IF NEW.status IN ('Approved', 'Rejected') AND NEW.decided_at IS NULL THEN
    NEW.decided_at := NOW();
  END IF;
  IF NEW.status = 'Approved' THEN
    UPDATE thrive.proposal_versions SET is_locked = TRUE WHERE id = NEW.proposal_version_id;
  END IF;
  RETURN NEW;
END;
$$;

-- 4. Proposal created_by immutability & locked proposal_versions guard
CREATE OR REPLACE FUNCTION thrive.guard_proposal_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = thrive, pg_temp
AS $$
BEGIN
  IF NEW.created_by <> OLD.created_by OR NEW.opportunity_id <> OLD.opportunity_id THEN
    RAISE EXCEPTION 'Cannot alter created_by or opportunity_id on proposal';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_proposal_update ON thrive.proposals;
CREATE TRIGGER trg_guard_proposal_update
  BEFORE UPDATE ON thrive.proposals
  FOR EACH ROW EXECUTE FUNCTION thrive.guard_proposal_update();

CREATE OR REPLACE FUNCTION thrive.guard_locked_proposal_version()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = thrive, pg_temp
AS $$
BEGIN
  IF OLD.is_locked = TRUE THEN
    RAISE EXCEPTION 'Approved or locked proposal_version cannot be modified';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_locked_proposal_version ON thrive.proposal_versions;
CREATE TRIGGER trg_guard_locked_proposal_version
  BEFORE UPDATE ON thrive.proposal_versions
  FOR EACH ROW EXECUTE FUNCTION thrive.guard_locked_proposal_version();

-- 5. Record-level parent opportunity/division isolation on Training BD & Project BD extensions
DROP POLICY IF EXISTS pol_thrive_training_opp_details_select ON thrive.training_opportunity_details;
CREATE POLICY pol_thrive_training_opp_details_select ON thrive.training_opportunity_details FOR SELECT TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid()))
    AND EXISTS (
      SELECT 1 FROM thrive.opportunities o
      WHERE o.id = opportunity_id
        AND o.business_division = 'Training BD'
        AND (
          thrive.has_role((SELECT auth.uid()), 'super_admin')
          OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
          OR (o.owner_id = (SELECT auth.uid()) AND thrive.has_role((SELECT auth.uid()), 'training_bd'))
        )
    )
  );

DROP POLICY IF EXISTS pol_thrive_training_opp_details_write ON thrive.training_opportunity_details;
CREATE POLICY pol_thrive_training_opp_details_write ON thrive.training_opportunity_details FOR INSERT TO authenticated
  WITH CHECK (
    thrive.is_active_user((SELECT auth.uid()))
    AND EXISTS (
      SELECT 1 FROM thrive.opportunities o
      WHERE o.id = opportunity_id
        AND o.business_division = 'Training BD'
        AND (
          thrive.has_role((SELECT auth.uid()), 'super_admin')
          OR (o.owner_id = (SELECT auth.uid()) AND thrive.has_role((SELECT auth.uid()), 'training_bd'))
        )
    )
  );

DROP POLICY IF EXISTS pol_thrive_training_prop_details_select ON thrive.training_proposal_details;
CREATE POLICY pol_thrive_training_prop_details_select ON thrive.training_proposal_details FOR SELECT TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid()))
    AND EXISTS (
      SELECT 1
      FROM thrive.proposal_versions pv
      JOIN thrive.proposals p ON p.id = pv.proposal_id
      JOIN thrive.opportunities o ON o.id = p.opportunity_id
      WHERE pv.id = proposal_version_id
        AND o.business_division = 'Training BD'
        AND (
          thrive.has_role((SELECT auth.uid()), 'super_admin')
          OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
          OR (o.owner_id = (SELECT auth.uid()) AND thrive.has_role((SELECT auth.uid()), 'training_bd'))
        )
    )
  );

DROP POLICY IF EXISTS pol_thrive_project_opp_details_select ON thrive.project_opportunity_details;
CREATE POLICY pol_thrive_project_opp_details_select ON thrive.project_opportunity_details FOR SELECT TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid()))
    AND EXISTS (
      SELECT 1 FROM thrive.opportunities o
      WHERE o.id = opportunity_id
        AND o.business_division = 'Project BD'
        AND (
          thrive.has_role((SELECT auth.uid()), 'super_admin')
          OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
          OR (o.owner_id = (SELECT auth.uid()) AND thrive.has_role((SELECT auth.uid()), 'project_bd'))
        )
    )
  );

DROP POLICY IF EXISTS pol_thrive_project_opp_details_write ON thrive.project_opportunity_details;
CREATE POLICY pol_thrive_project_opp_details_write ON thrive.project_opportunity_details FOR INSERT TO authenticated
  WITH CHECK (
    thrive.is_active_user((SELECT auth.uid()))
    AND EXISTS (
      SELECT 1 FROM thrive.opportunities o
      WHERE o.id = opportunity_id
        AND o.business_division = 'Project BD'
        AND (
          thrive.has_role((SELECT auth.uid()), 'super_admin')
          OR (o.owner_id = (SELECT auth.uid()) AND thrive.has_role((SELECT auth.uid()), 'project_bd'))
        )
    )
  );

DROP POLICY IF EXISTS pol_thrive_project_prop_details_select ON thrive.project_proposal_details;
CREATE POLICY pol_thrive_project_prop_details_select ON thrive.project_proposal_details FOR SELECT TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid()))
    AND EXISTS (
      SELECT 1
      FROM thrive.proposal_versions pv
      JOIN thrive.proposals p ON p.id = pv.proposal_id
      JOIN thrive.opportunities o ON o.id = p.opportunity_id
      WHERE pv.id = proposal_version_id
        AND o.business_division = 'Project BD'
        AND (
          thrive.has_role((SELECT auth.uid()), 'super_admin')
          OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
          OR (o.owner_id = (SELECT auth.uid()) AND thrive.has_role((SELECT auth.uid()), 'project_bd'))
        )
    )
  );

DROP POLICY IF EXISTS pol_thrive_project_partners_select ON thrive.project_opportunity_partners;
CREATE POLICY pol_thrive_project_partners_select ON thrive.project_opportunity_partners FOR SELECT TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid()))
    AND EXISTS (
      SELECT 1 FROM thrive.opportunities o
      WHERE o.id = opportunity_id
        AND o.business_division = 'Project BD'
        AND (
          thrive.has_role((SELECT auth.uid()), 'super_admin')
          OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
          OR (o.owner_id = (SELECT auth.uid()) AND thrive.has_role((SELECT auth.uid()), 'project_bd'))
        )
    )
  );

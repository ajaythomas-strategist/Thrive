-- ============================================================================
-- THRIVE — M3 Migration 004: Opportunities, Proposals, Approvals, Activities & Follow-ups
-- Schema: thrive ONLY
-- ============================================================================

CREATE TABLE IF NOT EXISTS thrive.opportunity_lost_reasons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS thrive.opportunities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_code TEXT UNIQUE,
  name TEXT NOT NULL,
  organisation_id UUID REFERENCES thrive.organisations(id) ON DELETE SET NULL,
  primary_contact_id UUID REFERENCES thrive.contacts(id) ON DELETE SET NULL,
  lead_id UUID REFERENCES thrive.leads(id) ON DELETE SET NULL,
  parent_opportunity_id UUID REFERENCES thrive.opportunities(id) ON DELETE SET NULL,
  business_division TEXT NOT NULL CHECK (business_division IN ('Training BD', 'Project BD')),
  business_category TEXT,
  owner_id UUID NOT NULL REFERENCES thrive.users(id),
  stage TEXT NOT NULL DEFAULT 'Qualification' CHECK (stage IN (
    'Qualification', 'Requirement Understanding', 'Solution / Proposal Preparation',
    'Proposal Submitted', 'Discussion / Negotiation', 'Verbal Confirmation',
    'Won', 'Lost', 'On Hold'
  )),
  probability_pct INTEGER NOT NULL DEFAULT 10 CHECK (probability_pct BETWEEN 0 AND 100),
  estimated_deal_value NUMERIC(14, 2),
  final_deal_value NUMERIC(14, 2),
  currency TEXT NOT NULL DEFAULT 'INR',
  expected_closing_date DATE,
  actual_close_date DATE,
  original_lead_source_id UUID REFERENCES thrive.lead_sources(id),
  lost_reason_id UUID REFERENCES thrive.opportunity_lost_reasons(id),
  lost_notes TEXT,
  qualification_tier TEXT DEFAULT 'Medium Potential' CHECK (qualification_tier IN ('High Potential', 'Medium Potential', 'Low Potential')),
  last_activity_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID NOT NULL REFERENCES thrive.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_thrive_opps_div_stage ON thrive.opportunities (business_division, stage);
CREATE INDEX IF NOT EXISTS idx_thrive_opps_owner_stage ON thrive.opportunities (owner_id, stage);
CREATE INDEX IF NOT EXISTS idx_thrive_opps_close_date ON thrive.opportunities (actual_close_date);

CREATE TABLE IF NOT EXISTS thrive.opportunity_stage_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id UUID NOT NULL REFERENCES thrive.opportunities(id) ON DELETE CASCADE,
  from_stage TEXT,
  to_stage TEXT NOT NULL,
  changed_by UUID NOT NULL REFERENCES thrive.users(id),
  changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS thrive.proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id UUID NOT NULL REFERENCES thrive.opportunities(id) ON DELETE CASCADE,
  proposal_number TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'Draft' CHECK (status IN (
    'Draft', 'Internal Review', 'Approved', 'Sent', 'Under Discussion', 'Accepted', 'Rejected', 'Expired'
  )),
  current_version_id UUID,
  created_by UUID NOT NULL REFERENCES thrive.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS thrive.proposal_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id UUID NOT NULL REFERENCES thrive.proposals(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  commercial_value NUMERIC(14, 2) NOT NULL CHECK (commercial_value >= 0),
  discount_pct NUMERIC(5, 2) NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'INR',
  scope_summary TEXT,
  deliverables TEXT,
  payment_terms TEXT,
  validity_date DATE,
  document_path TEXT,
  is_locked BOOLEAN NOT NULL DEFAULT FALSE,
  submitted_by UUID NOT NULL REFERENCES thrive.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (proposal_id, version_number)
);

CREATE TABLE IF NOT EXISTS thrive.commercial_approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_version_id UUID NOT NULL REFERENCES thrive.proposal_versions(id) ON DELETE CASCADE,
  requested_by UUID NOT NULL REFERENCES thrive.users(id),
  approver_id UUID REFERENCES thrive.users(id),
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  decision_notes TEXT,
  decided_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (approver_id IS NULL OR approver_id <> requested_by)
);

CREATE TABLE IF NOT EXISTS thrive.activity_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS thrive.activity_outcomes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS thrive.activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  activity_type_id UUID NOT NULL REFERENCES thrive.activity_types(id),
  description TEXT,
  business_division TEXT NOT NULL CHECK (business_division IN ('Marketing', 'CRM', 'Sales', 'Training BD', 'Project BD')),
  organisation_id UUID REFERENCES thrive.organisations(id) ON DELETE SET NULL,
  contact_id UUID REFERENCES thrive.contacts(id) ON DELETE SET NULL,
  lead_id UUID REFERENCES thrive.leads(id) ON DELETE SET NULL,
  opportunity_id UUID REFERENCES thrive.opportunities(id) ON DELETE SET NULL,
  owner_id UUID NOT NULL REFERENCES thrive.users(id),
  status TEXT NOT NULL DEFAULT 'Planned' CHECK (status IN ('Planned', 'In Progress', 'Completed', 'Cancelled', 'Not Completed')),
  planned_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  outcome_id UUID REFERENCES thrive.activity_outcomes(id),
  notes TEXT,
  is_system_generated BOOLEAN NOT NULL DEFAULT FALSE,
  idempotency_key TEXT UNIQUE,
  created_by UUID REFERENCES thrive.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS thrive.follow_ups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  business_division TEXT NOT NULL CHECK (business_division IN ('Marketing', 'CRM', 'Sales', 'Training BD', 'Project BD')),
  related_activity_id UUID REFERENCES thrive.activities(id) ON DELETE SET NULL,
  contact_id UUID REFERENCES thrive.contacts(id) ON DELETE SET NULL,
  lead_id UUID REFERENCES thrive.leads(id) ON DELETE SET NULL,
  opportunity_id UUID REFERENCES thrive.opportunities(id) ON DELETE SET NULL,
  assigned_user_id UUID NOT NULL REFERENCES thrive.users(id),
  due_at TIMESTAMPTZ NOT NULL,
  previous_due_at TIMESTAMPTZ,
  priority TEXT NOT NULL DEFAULT 'Normal' CHECK (priority IN ('Low', 'Normal', 'High', 'Urgent')),
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Completed', 'Cancelled')),
  completion_outcome TEXT,
  completed_at TIMESTAMPTZ,
  created_by UUID NOT NULL REFERENCES thrive.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_thrive_followups_due ON thrive.follow_ups (assigned_user_id, status, due_at);

-- Strict Division Isolation RLS
ALTER TABLE thrive.opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.follow_ups ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pol_thrive_opps_select ON thrive.opportunities;
CREATE POLICY pol_thrive_opps_select ON thrive.opportunities FOR SELECT TO authenticated
  USING (
    thrive.is_active_user(auth.uid()) AND (
      thrive.has_role(auth.uid(), 'super_admin')
      OR thrive.has_role(auth.uid(), 'ceo_management')
      OR (owner_id = auth.uid() AND business_division = thrive.user_division(auth.uid()))
    )
  );

DROP POLICY IF EXISTS pol_thrive_followups_select ON thrive.follow_ups;
CREATE POLICY pol_thrive_followups_select ON thrive.follow_ups FOR SELECT TO authenticated
  USING (
    thrive.is_active_user(auth.uid()) AND (
      assigned_user_id = auth.uid()
      OR thrive.has_role(auth.uid(), 'super_admin')
      OR thrive.has_role(auth.uid(), 'ceo_management')
    )
  );

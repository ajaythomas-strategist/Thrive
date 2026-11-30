-- ============================================================================
-- THRIVE — M4 Migration 005: Training BD & Project BD Catalogues & Extensions
-- Schema: thrive ONLY (Strict Cross-Division Isolation)
-- ============================================================================

CREATE TABLE IF NOT EXISTS thrive.training_programmes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  programme_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'College & Institutional Training', 'Corporate Training', 'Online Training',
    'Professional Training Programmes', 'Training Partnerships'
  )),
  subject_area TEXT NOT NULL,
  delivery_mode TEXT NOT NULL,
  standard_duration TEXT,
  indicative_price NUMERIC(14, 2),
  currency TEXT NOT NULL DEFAULT 'INR',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID NOT NULL REFERENCES thrive.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS thrive.training_opportunity_details (
  opportunity_id UUID PRIMARY KEY REFERENCES thrive.opportunities(id) ON DELETE CASCADE,
  training_category TEXT NOT NULL,
  programme_id UUID REFERENCES thrive.training_programmes(id),
  expected_participants INTEGER,
  delivery_mode TEXT,
  engagement_type TEXT,
  preferred_dates TEXT,
  procurement_notes TEXT
);

CREATE TABLE IF NOT EXISTS thrive.training_proposal_details (
  proposal_version_id UUID PRIMARY KEY REFERENCES thrive.proposal_versions(id) ON DELETE CASCADE,
  curriculum_outline TEXT,
  estimated_trainers INTEGER,
  participant_count INTEGER,
  delivery_mode TEXT
);

CREATE TABLE IF NOT EXISTS thrive.project_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS thrive.project_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category_id UUID NOT NULL REFERENCES thrive.project_categories(id),
  description TEXT,
  typical_deliverables TEXT,
  indicative_timeline TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID NOT NULL REFERENCES thrive.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS thrive.project_opportunity_details (
  opportunity_id UUID PRIMARY KEY REFERENCES thrive.opportunities(id) ON DELETE CASCADE,
  project_category_id UUID REFERENCES thrive.project_categories(id),
  service_id UUID REFERENCES thrive.project_services(id),
  customer_problem TEXT,
  customer_requirements TEXT,
  kvj_assumptions TEXT,
  pricing_model TEXT,
  technical_feasibility_reviewed BOOLEAN NOT NULL DEFAULT FALSE,
  feasibility_reviewed_by UUID REFERENCES thrive.users(id),
  feasibility_reviewed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS thrive.project_proposal_details (
  proposal_version_id UUID PRIMARY KEY REFERENCES thrive.proposal_versions(id) ON DELETE CASCADE,
  technical_approach TEXT,
  exclusions TEXT,
  assumptions TEXT,
  commercial_model TEXT
);

CREATE TABLE IF NOT EXISTS thrive.project_opportunity_partners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id UUID NOT NULL REFERENCES thrive.opportunities(id) ON DELETE CASCADE,
  partner_organisation_id UUID REFERENCES thrive.organisations(id),
  partner_contact_id UUID REFERENCES thrive.contacts(id),
  partnership_type TEXT NOT NULL,
  arrangement_notes TEXT
);

-- Strict Division Isolation RLS for Training BD vs Project BD
ALTER TABLE thrive.training_programmes ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.training_opportunity_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.project_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.project_opportunity_details ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pol_thrive_training_prog_select ON thrive.training_programmes;
CREATE POLICY pol_thrive_training_prog_select ON thrive.training_programmes FOR SELECT TO authenticated
  USING (
    thrive.has_role(auth.uid(), 'super_admin')
    OR thrive.has_role(auth.uid(), 'ceo_management')
    OR thrive.has_role(auth.uid(), 'training_bd')
  );

DROP POLICY IF EXISTS pol_thrive_project_srv_select ON thrive.project_services;
CREATE POLICY pol_thrive_project_srv_select ON thrive.project_services FOR SELECT TO authenticated
  USING (
    thrive.has_role(auth.uid(), 'super_admin')
    OR thrive.has_role(auth.uid(), 'ceo_management')
    OR thrive.has_role(auth.uid(), 'project_bd')
  );

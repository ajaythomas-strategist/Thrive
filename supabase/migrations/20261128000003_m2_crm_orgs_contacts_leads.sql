-- ============================================================================
-- THRIVE — M2 Migration 003: CRM Foundation (Organisations, Departments, Contacts, Leads)
-- Schema: thrive ONLY (No UCT, No public)
-- ============================================================================

CREATE TABLE IF NOT EXISTS thrive.lead_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS thrive.organisations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  legal_name TEXT,
  org_type TEXT NOT NULL CHECK (org_type IN (
    'College', 'University', 'Educational Institution', 'School / Training Institution',
    'Corporate Company', 'Government Organisation', 'NGO / Non-Profit', 'Individual Business Prospect', 'Other'
  )),
  industry TEXT,
  website TEXT,
  normalised_domain TEXT,
  official_email TEXT,
  phone TEXT,
  address_line TEXT,
  city TEXT,
  state TEXT,
  country TEXT NOT NULL DEFAULT 'India',
  pin_code TEXT,
  size_band TEXT,
  discovery_source_id UUID REFERENCES thrive.lead_sources(id),
  relationship_status TEXT NOT NULL DEFAULT 'Prospect',
  lifecycle_status TEXT NOT NULL DEFAULT 'Prospect' CHECK (lifecycle_status IN (
    'Prospect', 'Active', 'Dormant', 'Archived', 'Merged'
  )),
  division_scope TEXT NOT NULL DEFAULT 'General' CHECK (division_scope IN ('Training BD', 'Project BD', 'Both', 'General')),
  owner_id UUID NOT NULL REFERENCES thrive.users(id),
  merged_into_id UUID REFERENCES thrive.organisations(id),
  tags TEXT[] NOT NULL DEFAULT '{}',
  notes TEXT,
  created_by UUID NOT NULL REFERENCES thrive.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_thrive_orgs_owner_status ON thrive.organisations (owner_id, lifecycle_status);
CREATE INDEX IF NOT EXISTS idx_thrive_orgs_domain ON thrive.organisations (normalised_domain);

DROP TRIGGER IF EXISTS trg_thrive_organisations_updated_at ON thrive.organisations;
CREATE TRIGGER trg_thrive_organisations_updated_at
  BEFORE UPDATE ON thrive.organisations FOR EACH ROW EXECUTE FUNCTION thrive.set_updated_at();

CREATE TABLE IF NOT EXISTS thrive.departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id UUID NOT NULL REFERENCES thrive.organisations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  normalised_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Inactive', 'Archived')),
  notes TEXT,
  created_by UUID NOT NULL REFERENCES thrive.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (organisation_id, normalised_name)
);

CREATE TABLE IF NOT EXISTS thrive.contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id UUID REFERENCES thrive.organisations(id) ON DELETE SET NULL,
  department_id UUID REFERENCES thrive.departments(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  designation TEXT,
  official_email TEXT,
  alternative_email TEXT,
  mobile_number TEXT,
  office_number TEXT,
  whatsapp_number TEXT,
  linkedin_url TEXT,
  preferred_channel TEXT DEFAULT 'Email',
  contact_category TEXT,
  authority_level TEXT DEFAULT 'Unknown' CHECK (authority_level IN ('High', 'Medium', 'Low', 'Unknown')),
  lifecycle_status TEXT NOT NULL DEFAULT 'New' CHECK (lifecycle_status IN (
    'New', 'Engaged', 'Active', 'Do Not Contact', 'Archived', 'Merged'
  )),
  email_opt_out BOOLEAN NOT NULL DEFAULT FALSE,
  owner_id UUID NOT NULL REFERENCES thrive.users(id),
  merged_into_id UUID REFERENCES thrive.contacts(id),
  last_contacted_at TIMESTAMPTZ,
  next_followup_at TIMESTAMPTZ,
  tags TEXT[] NOT NULL DEFAULT '{}',
  notes TEXT,
  created_by UUID NOT NULL REFERENCES thrive.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_thrive_contacts_email ON thrive.contacts (LOWER(official_email));
CREATE INDEX IF NOT EXISTS idx_thrive_contacts_owner ON thrive.contacts (owner_id, lifecycle_status);

CREATE TABLE IF NOT EXISTS thrive.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_code TEXT UNIQUE,
  title TEXT NOT NULL,
  organisation_id UUID REFERENCES thrive.organisations(id) ON DELETE SET NULL,
  department_id UUID REFERENCES thrive.departments(id) ON DELETE SET NULL,
  contact_id UUID REFERENCES thrive.contacts(id) ON DELETE SET NULL,
  intake_email TEXT,
  intake_phone TEXT,
  intake_company_name TEXT,
  needs_master_linking BOOLEAN NOT NULL DEFAULT FALSE,
  original_lead_source_id UUID NOT NULL REFERENCES thrive.lead_sources(id),
  latest_lead_source_id UUID REFERENCES thrive.lead_sources(id),
  capture_channel TEXT NOT NULL DEFAULT 'Manual CRM',
  service_interest TEXT[] NOT NULL DEFAULT '{}',
  business_division TEXT NOT NULL DEFAULT 'Unassigned' CHECK (business_division IN ('Training BD', 'Project BD', 'Unassigned')),
  owner_id UUID REFERENCES thrive.users(id),
  assigned_employee_id UUID REFERENCES thrive.users(id),
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN (
    'New', 'Not Contacted', 'Contacted', 'Initial Discussion', 'Requirement Identified',
    'Qualified', 'Converted', 'Not Interested', 'Disqualified', 'On Hold', 'Archived'
  )),
  priority TEXT NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High', 'Urgent')),
  temperature TEXT NOT NULL DEFAULT 'Warm' CHECK (temperature IN ('Hot', 'Warm', 'Cold')),
  estimated_deal_value NUMERIC(14, 2),
  currency TEXT NOT NULL DEFAULT 'INR',
  expected_conversion_date DATE,
  disqualification_reason TEXT,
  qualification_notes TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_term TEXT,
  utm_content TEXT,
  converted_opportunity_id UUID,
  converted_at TIMESTAMPTZ,
  converted_by UUID REFERENCES thrive.users(id),
  last_activity_at TIMESTAMPTZ DEFAULT NOW(),
  created_by UUID REFERENCES thrive.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_thrive_leads_owner_status ON thrive.leads (owner_id, status);
CREATE INDEX IF NOT EXISTS idx_thrive_leads_division_status ON thrive.leads (business_division, status);

CREATE TABLE IF NOT EXISTS thrive.lead_assignment_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES thrive.leads(id) ON DELETE CASCADE,
  from_user_id UUID REFERENCES thrive.users(id),
  to_user_id UUID REFERENCES thrive.users(id),
  changed_by UUID NOT NULL REFERENCES thrive.users(id),
  reason TEXT,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS Policies (Own Only Default + Division Isolation)
ALTER TABLE thrive.lead_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.organisations ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.lead_assignment_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pol_thrive_lead_sources_select ON thrive.lead_sources;
CREATE POLICY pol_thrive_lead_sources_select ON thrive.lead_sources FOR SELECT TO authenticated
  USING (thrive.is_active_user(auth.uid()));

DROP POLICY IF EXISTS pol_thrive_orgs_select ON thrive.organisations;
CREATE POLICY pol_thrive_orgs_select ON thrive.organisations FOR SELECT TO authenticated
  USING (
    thrive.is_active_user(auth.uid()) AND (
      owner_id = auth.uid()
      OR thrive.has_role(auth.uid(), 'super_admin')
      OR thrive.has_role(auth.uid(), 'ceo_management')
      OR thrive.has_role(auth.uid(), 'marketing')
    )
  );

DROP POLICY IF EXISTS pol_thrive_contacts_select ON thrive.contacts;
CREATE POLICY pol_thrive_contacts_select ON thrive.contacts FOR SELECT TO authenticated
  USING (
    thrive.is_active_user(auth.uid()) AND (
      owner_id = auth.uid()
      OR thrive.has_role(auth.uid(), 'super_admin')
      OR thrive.has_role(auth.uid(), 'ceo_management')
      OR thrive.has_role(auth.uid(), 'marketing')
    )
  );

DROP POLICY IF EXISTS pol_thrive_leads_select ON thrive.leads;
CREATE POLICY pol_thrive_leads_select ON thrive.leads FOR SELECT TO authenticated
  USING (
    thrive.is_active_user(auth.uid()) AND (
      owner_id = auth.uid()
      OR assigned_employee_id = auth.uid()
      OR thrive.has_role(auth.uid(), 'super_admin')
      OR thrive.has_role(auth.uid(), 'ceo_management')
      OR thrive.has_role(auth.uid(), 'marketing')
    )
  );

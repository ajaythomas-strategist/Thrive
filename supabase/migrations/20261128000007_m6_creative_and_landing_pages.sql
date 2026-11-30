-- ============================================================================
-- THRIVE — M6 Migration 007: Poster Studio & Landing Page Builder / Publishing
-- Schema: thrive ONLY
-- ============================================================================

CREATE TABLE IF NOT EXISTS thrive.creative_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  is_email_safe BOOLEAN NOT NULL DEFAULT FALSE,
  is_public_published BOOLEAN NOT NULL DEFAULT FALSE,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  uploaded_by UUID NOT NULL REFERENCES thrive.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS thrive.creative_designs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  preset_type TEXT NOT NULL,
  width_px INTEGER NOT NULL,
  height_px INTEGER NOT NULL,
  design_json JSONB NOT NULL,
  campaign_id UUID REFERENCES thrive.campaigns(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'saved', 'archived')),
  owner_id UUID NOT NULL REFERENCES thrive.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS thrive.landing_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  campaign_id UUID REFERENCES thrive.campaigns(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'unpublished', 'archived')),
  draft_version_id UUID,
  published_version_id UUID,
  owner_id UUID NOT NULL REFERENCES thrive.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS thrive.landing_page_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  landing_page_id UUID NOT NULL REFERENCES thrive.landing_pages(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  html_source TEXT NOT NULL,
  css_source TEXT NOT NULL DEFAULT '',
  js_source TEXT NOT NULL DEFAULT '',
  seo_title TEXT,
  meta_description TEXT,
  is_published_snapshot BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID NOT NULL REFERENCES thrive.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (landing_page_id, version_number)
);

CREATE TABLE IF NOT EXISTS thrive.landing_page_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  landing_page_id UUID NOT NULL REFERENCES thrive.landing_pages(id) ON DELETE CASCADE,
  raw_payload_json JSONB NOT NULL,
  validation_status TEXT NOT NULL CHECK (validation_status IN ('valid', 'spam', 'duplicate', 'pending_verification')),
  consent_enquiry BOOLEAN NOT NULL DEFAULT FALSE,
  consent_marketing BOOLEAN NOT NULL DEFAULT FALSE,
  ip_hash TEXT,
  created_lead_id UUID REFERENCES thrive.leads(id) ON DELETE SET NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE thrive.creative_designs ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.landing_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.landing_page_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pol_thrive_designs_select ON thrive.creative_designs;
CREATE POLICY pol_thrive_designs_select ON thrive.creative_designs FOR SELECT TO authenticated
  USING (
    thrive.is_active_user(auth.uid()) AND (
      owner_id = auth.uid()
      OR thrive.has_role(auth.uid(), 'super_admin')
      OR thrive.has_role(auth.uid(), 'marketing')
    )
  );

DROP POLICY IF EXISTS pol_thrive_landing_pages_select ON thrive.landing_pages;
CREATE POLICY pol_thrive_landing_pages_select ON thrive.landing_pages FOR SELECT TO authenticated
  USING (
    thrive.is_active_user(auth.uid()) AND (
      owner_id = auth.uid()
      OR status = 'published'
      OR thrive.has_role(auth.uid(), 'super_admin')
      OR thrive.has_role(auth.uid(), 'marketing')
    )
  );

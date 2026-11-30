-- ============================================================================
-- THRIVE — M7 Migration 008: Social Media Registry, Content Calendar & Ad Budgets
-- Schema: thrive ONLY
-- ============================================================================

CREATE TABLE IF NOT EXISTS thrive.social_platform_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform TEXT NOT NULL CHECK (platform IN ('Facebook', 'Instagram', 'LinkedIn', 'YouTube', 'Telegram', 'WhatsApp', 'X')),
  profile_url TEXT NOT NULL,
  account_name TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  owner_id UUID NOT NULL REFERENCES thrive.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS thrive.social_content_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  platform_account_id UUID REFERENCES thrive.social_platform_accounts(id) ON DELETE SET NULL,
  campaign_id UUID REFERENCES thrive.campaigns(id) ON DELETE SET NULL,
  caption TEXT,
  landing_page_url TEXT,
  status TEXT NOT NULL DEFAULT 'Idea' CHECK (status IN (
    'Idea', 'Draft', 'Review', 'Approved', 'Scheduled', 'Published', 'Archived'
  )),
  planned_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  published_post_url TEXT,
  owner_id UUID NOT NULL REFERENCES thrive.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS thrive.advertising_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  campaign_id UUID REFERENCES thrive.campaigns(id) ON DELETE SET NULL,
  platform TEXT NOT NULL CHECK (platform IN ('Meta Ads', 'Google Ads', 'LinkedIn Ads', 'YouTube Ads', 'Other')),
  planned_budget NUMERIC(14, 2) NOT NULL DEFAULT 0,
  approved_budget NUMERIC(14, 2) NOT NULL DEFAULT 0,
  actual_spend NUMERIC(14, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'Draft' CHECK (status IN (
    'Draft', 'Planned', 'Approval Pending', 'Approved', 'Active', 'Paused', 'Completed', 'Cancelled'
  )),
  approved_by UUID REFERENCES thrive.users(id),
  owner_id UUID NOT NULL REFERENCES thrive.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS thrive.advertising_performance_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ad_campaign_id UUID NOT NULL REFERENCES thrive.advertising_campaigns(id) ON DELETE CASCADE,
  snapshot_date DATE NOT NULL,
  impressions INTEGER,
  clicks INTEGER,
  spend NUMERIC(14, 2),
  source TEXT NOT NULL DEFAULT 'Manual',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE thrive.social_content_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.advertising_campaigns ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pol_thrive_social_posts_select ON thrive.social_content_posts;
CREATE POLICY pol_thrive_social_posts_select ON thrive.social_content_posts FOR SELECT TO authenticated
  USING (
    thrive.is_active_user(auth.uid()) AND (
      owner_id = auth.uid()
      OR thrive.has_role(auth.uid(), 'super_admin')
      OR thrive.has_role(auth.uid(), 'ceo_management')
      OR thrive.has_role(auth.uid(), 'marketing')
    )
  );

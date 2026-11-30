-- ============================================================================
-- THRIVE — M8 Migration 016: Email Open & Click Tracking Ledger
-- Schema: thrive ONLY
-- ============================================================================

CREATE TABLE IF NOT EXISTS thrive.email_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tracking_id UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  source_type TEXT NOT NULL CHECK (source_type IN ('inbox', 'campaign')),
  source_id UUID,
  recipient_email TEXT NOT NULL,
  subject TEXT,
  owner_id UUID NOT NULL REFERENCES thrive.users(id) ON DELETE CASCADE,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  opened_at TIMESTAMPTZ,
  open_count INTEGER NOT NULL DEFAULT 0,
  last_opened_at TIMESTAMPTZ,
  last_user_agent TEXT,
  click_count INTEGER NOT NULL DEFAULT 0,
  last_clicked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_thrive_email_tracking_owner_sent
  ON thrive.email_tracking (owner_id, sent_at DESC);

CREATE INDEX IF NOT EXISTS idx_thrive_email_tracking_source
  ON thrive.email_tracking (source_type, source_id);

ALTER TABLE thrive.email_tracking ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pol_thrive_email_tracking_select ON thrive.email_tracking;
CREATE POLICY pol_thrive_email_tracking_select ON thrive.email_tracking
  FOR SELECT TO authenticated
  USING (
    thrive.is_active_user((SELECT auth.uid())) AND (
      owner_id = (SELECT auth.uid())
      OR (
        source_type = 'campaign' AND (
          thrive.has_role((SELECT auth.uid()), 'super_admin')
          OR thrive.has_role((SELECT auth.uid()), 'ceo_management')
          OR thrive.has_role((SELECT auth.uid()), 'marketing')
        )
      )
    )
  );

DROP POLICY IF EXISTS pol_thrive_email_tracking_insert ON thrive.email_tracking;
CREATE POLICY pol_thrive_email_tracking_insert ON thrive.email_tracking
  FOR INSERT TO authenticated
  WITH CHECK (
    thrive.is_active_user((SELECT auth.uid()))
    AND owner_id = (SELECT auth.uid())
  );

GRANT SELECT, INSERT, UPDATE ON thrive.email_tracking TO authenticated;
GRANT ALL ON thrive.email_tracking TO service_role;
REVOKE DELETE ON thrive.email_tracking FROM authenticated, anon;

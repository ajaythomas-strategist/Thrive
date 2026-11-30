-- ============================================================================
-- THRIVE — M8 Migration 015: Campaign Bulk Send Ledger & Telegram Update Idempotency
-- Schema: thrive ONLY (Required for PT-06 & PT-07 live execution)
-- NOTE: Do NOT execute against hosted DB without explicit owner approval.
-- ============================================================================

CREATE TABLE IF NOT EXISTS thrive.campaign_email_sends (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES thrive.campaigns(id) ON DELETE CASCADE,
  contact_id UUID NOT NULL REFERENCES thrive.contacts(id) ON DELETE CASCADE,
  recipient_email TEXT NOT NULL,
  idempotency_key TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL CHECK (status IN ('pending', 'sent', 'failed', 'suppressed', 'skipped_cap')),
  provider_message_id TEXT,
  error_message TEXT,
  sent_at TIMESTAMPTZ,
  owner_id UUID NOT NULL REFERENCES thrive.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_thrive_campaign_sends_recipient_sent
  ON thrive.campaign_email_sends (recipient_email, sent_at DESC);

CREATE TABLE IF NOT EXISTS thrive.telegram_processed_updates (
  update_id BIGINT PRIMARY KEY,
  telegram_user_id BIGINT,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE thrive.campaign_email_sends ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.telegram_processed_updates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pol_thrive_campaign_sends_select ON thrive.campaign_email_sends;
CREATE POLICY pol_thrive_campaign_sends_select ON thrive.campaign_email_sends
  FOR SELECT TO authenticated
  USING (
    thrive.is_active_user(auth.uid()) AND (
      owner_id = auth.uid()
      OR thrive.has_role(auth.uid(), 'super_admin')
      OR thrive.has_role(auth.uid(), 'ceo_management')
      OR thrive.has_role(auth.uid(), 'marketing')
    )
  );

DROP POLICY IF EXISTS pol_thrive_campaign_sends_insert ON thrive.campaign_email_sends;
CREATE POLICY pol_thrive_campaign_sends_insert ON thrive.campaign_email_sends
  FOR INSERT TO authenticated
  WITH CHECK (
    thrive.is_active_user(auth.uid()) AND (
      thrive.has_role(auth.uid(), 'marketing')
      OR thrive.has_role(auth.uid(), 'super_admin')
    )
  );

DROP POLICY IF EXISTS pol_thrive_tg_updates_deny_auth ON thrive.telegram_processed_updates;
CREATE POLICY pol_thrive_tg_updates_deny_auth ON thrive.telegram_processed_updates
  FOR SELECT TO authenticated
  USING (FALSE);

GRANT SELECT, INSERT, UPDATE ON thrive.campaign_email_sends TO authenticated;
REVOKE DELETE ON thrive.campaign_email_sends FROM authenticated, anon;
REVOKE ALL ON thrive.telegram_processed_updates FROM authenticated, anon;

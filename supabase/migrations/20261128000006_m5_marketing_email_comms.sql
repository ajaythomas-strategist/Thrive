-- ============================================================================
-- THRIVE — M5 Migration 006: Marketing, Email OAuth, Inbox, Designer, WhatsApp & Telegram Bot
-- Schema: thrive ONLY (Owner-Only Mailbox Privacy + Consent/Suppression)
-- ============================================================================

CREATE TABLE IF NOT EXISTS thrive.marketing_channels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  channel_type TEXT NOT NULL CHECK (channel_type IN ('Organic', 'Referral', 'Direct', 'Paid')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS thrive.campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  objective TEXT NOT NULL,
  business_division TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Draft' CHECK (status IN (
    'Draft', 'Planned', 'Approved', 'Scheduled', 'Active', 'Paused', 'Completed', 'Cancelled'
  )),
  planned_budget NUMERIC(14, 2) NOT NULL DEFAULT 0,
  actual_spend NUMERIC(14, 2) NOT NULL DEFAULT 0,
  approved_by UUID REFERENCES thrive.users(id),
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  start_date DATE NOT NULL,
  end_date DATE,
  owner_id UUID NOT NULL REFERENCES thrive.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Owner-only OAuth Email Accounts (Super Admin & CEO barred from reading tokens/inbox)
CREATE TABLE IF NOT EXISTS thrive.email_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID NOT NULL REFERENCES thrive.users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK (provider IN ('gmail', 'outlook')),
  email_address TEXT NOT NULL,
  encrypted_access_token TEXT NOT NULL,
  encrypted_refresh_token TEXT NOT NULL,
  key_version INTEGER NOT NULL DEFAULT 1,
  token_expires_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'Connected' CHECK (status IN ('Connected', 'Disconnected', 'Needs Reconnection')),
  is_default_sender BOOLEAN NOT NULL DEFAULT FALSE,
  daily_sent_count INTEGER NOT NULL DEFAULT 0,
  daily_sent_date DATE NOT NULL DEFAULT CURRENT_DATE,
  sync_cursor TEXT,
  last_synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (owner_user_id, email_address)
);

CREATE TABLE IF NOT EXISTS thrive.email_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID NOT NULL REFERENCES thrive.email_accounts(id) ON DELETE CASCADE,
  owner_user_id UUID NOT NULL REFERENCES thrive.users(id) ON DELETE CASCADE,
  provider_message_id TEXT NOT NULL,
  provider_thread_id TEXT NOT NULL,
  folder TEXT NOT NULL CHECK (folder IN ('inbox', 'sent')),
  subject TEXT,
  from_email TEXT NOT NULL,
  to_emails TEXT[] NOT NULL DEFAULT '{}',
  snippet TEXT,
  sent_at TIMESTAMPTZ NOT NULL,
  is_crm_logged BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE (account_id, provider_message_id)
);

CREATE TABLE IF NOT EXISTS thrive.email_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  editor_mode TEXT NOT NULL DEFAULT 'visual_blocks' CHECK (editor_mode IN ('visual_blocks', 'custom_html')),
  design_json JSONB,
  compiled_html TEXT NOT NULL,
  visibility_scope TEXT NOT NULL DEFAULT 'personal' CHECK (visibility_scope IN ('personal', 'team', 'org')),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  owner_id UUID NOT NULL REFERENCES thrive.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS thrive.email_consent_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id UUID NOT NULL REFERENCES thrive.contacts(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  consent_status TEXT NOT NULL DEFAULT 'Unknown' CHECK (consent_status IN ('Consented', 'Unknown', 'Withdrawn')),
  consent_source TEXT NOT NULL,
  consented_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS thrive.email_suppression_list (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  reason TEXT NOT NULL CHECK (reason IN ('unsubscribed', 'hard_bounce', 'complaint', 'invalid')),
  suppressed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS thrive.whatsapp_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  body_text TEXT NOT NULL,
  visibility_scope TEXT NOT NULL DEFAULT 'org',
  owner_id UUID NOT NULL REFERENCES thrive.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS thrive.telegram_link_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES thrive.users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS thrive.telegram_user_connections (
  user_id UUID PRIMARY KEY REFERENCES thrive.users(id) ON DELETE CASCADE,
  telegram_user_id BIGINT NOT NULL UNIQUE,
  telegram_chat_id BIGINT NOT NULL,
  telegram_username TEXT,
  status TEXT NOT NULL DEFAULT 'connected' CHECK (status IN ('connected', 'blocked', 'disconnected')),
  linked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  disconnected_at TIMESTAMPTZ
);

-- Strictly Owner-Only RLS on Private Email Accounts & Messages
ALTER TABLE thrive.email_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.email_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE thrive.telegram_user_connections ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pol_thrive_email_accounts_owner ON thrive.email_accounts;
CREATE POLICY pol_thrive_email_accounts_owner ON thrive.email_accounts FOR ALL TO authenticated
  USING (owner_user_id = auth.uid() AND thrive.is_active_user(auth.uid()))
  WITH CHECK (owner_user_id = auth.uid() AND thrive.is_active_user(auth.uid()));

DROP POLICY IF EXISTS pol_thrive_email_messages_owner ON thrive.email_messages;
CREATE POLICY pol_thrive_email_messages_owner ON thrive.email_messages FOR ALL TO authenticated
  USING (owner_user_id = auth.uid() AND thrive.is_active_user(auth.uid()))
  WITH CHECK (owner_user_id = auth.uid() AND thrive.is_active_user(auth.uid()));

DROP POLICY IF EXISTS pol_thrive_tg_conn_owner ON thrive.telegram_user_connections;
CREATE POLICY pol_thrive_tg_conn_owner ON thrive.telegram_user_connections FOR SELECT TO authenticated
  USING (user_id = auth.uid() AND thrive.is_active_user(auth.uid()));

-- ============================================================================
-- THRIVE by KVJ Analytics — Canonical Reference Seed Data
-- Roles, Permissions & Lookup Tables (NO hardcoded user emails or credentials)
-- ============================================================================

INSERT INTO thrive.roles (code, name, description) VALUES
  ('super_admin', 'Super Admin', 'Full THRIVE configuration, user & role governance (no private mailbox read)'),
  ('ceo_management', 'CEO / Management', 'Company-wide read & executive analytics oversight'),
  ('marketing', 'Marketing', 'Campaigns, creatives, landing pages, email marketing & lead capture'),
  ('sales', 'Sales', 'Lead qualification, sales pipeline, proposals & follow-ups'),
  ('training_bd', 'Training BD', 'College, institutional, corporate & online training BD (isolated from Project BD)'),
  ('project_bd', 'Project BD', 'Analytics, BI, automation, software & consulting BD (isolated from Training BD)')
ON CONFLICT (code) DO NOTHING;

INSERT INTO thrive.permissions (code, module, action, description) VALUES
  ('dashboard.view', 'dashboard', 'view', 'View role dashboard'),
  ('users.view', 'user_management', 'view', 'View THRIVE users'),
  ('users.manage', 'user_management', 'manage', 'Invite, activate, deactivate & assign user roles'),
  ('settings.configure', 'system_settings', 'configure', 'Configure system settings & feature flags'),
  ('audit.view', 'audit_logs', 'view', 'View immutable audit logs'),
  ('audit.export', 'audit_logs', 'export', 'Export audit summaries'),
  ('training_bd.view', 'training_bd', 'view', 'View Training BD records'),
  ('project_bd.view', 'project_bd', 'view', 'View Project BD records'),
  ('proposals.approve', 'proposals', 'approve', 'Approve commercial proposals & discounts'),
  ('reports.export', 'reports', 'export', 'Export analytics reports')
ON CONFLICT (code) DO NOTHING;

INSERT INTO thrive.lead_sources (code, name) VALUES
  ('inbound_web', 'Inbound Website Form'),
  ('campus_outreach', 'Campus Outreach'),
  ('linkedin', 'LinkedIn Outreach'),
  ('referral', 'Partner / Client Referral'),
  ('manual_crm', 'Manual CRM Entry')
ON CONFLICT (code) DO NOTHING;

INSERT INTO thrive.opportunity_lost_reasons (code, label) VALUES
  ('budget', 'Budget Constraint'),
  ('timeline', 'Timeline Deferred'),
  ('competitor', 'Selected Competitor'),
  ('no_decision', 'No Decision / Stalled')
ON CONFLICT (code) DO NOTHING;

INSERT INTO thrive.activity_types (code, name) VALUES
  ('call', 'Call'),
  ('meeting', 'Meeting'),
  ('email', 'Email'),
  ('demo', 'Demo'),
  ('note', 'Note')
ON CONFLICT (code) DO NOTHING;

INSERT INTO thrive.activity_outcomes (code, label) VALUES
  ('positive', 'Positive / Next Step Agreed'),
  ('neutral', 'Neutral / Follow-up Required'),
  ('not_reachable', 'Not Reachable'),
  ('disqualified', 'Not Interested / Disqualified')
ON CONFLICT (code) DO NOTHING;

INSERT INTO thrive.project_categories (code, name) VALUES
  ('data_arch', 'Data Architecture & BI'),
  ('applied_ml', 'Applied ML & Forecasting'),
  ('automation', 'Workflow & Excel Automation')
ON CONFLICT (code) DO NOTHING;

INSERT INTO thrive.marketing_channels (code, name, channel_type) VALUES
  ('organic_social', 'Organic Social Media', 'Organic'),
  ('paid_ads', 'Paid Digital Ads', 'Paid'),
  ('direct_web', 'Direct Website / Landing Page', 'Direct'),
  ('referral_partner', 'Partner Referral', 'Referral')
ON CONFLICT (code) DO NOTHING;

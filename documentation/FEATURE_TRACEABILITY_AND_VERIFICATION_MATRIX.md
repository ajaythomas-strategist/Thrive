# THRIVE — Feature Traceability & Verification Matrix

| Feature / Module | UI | API | Domain Logic | Persistence Adapter | PostgreSQL Tested | Auth/RLS Tested | E2E Tested | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Executive Dashboard | `DashboardClient` | `/api/thrive/analytics/summary` | `revenue.ts` | Supabase + `mock-repo` | `BLOCKED` | `BLOCKED` (App RBAC `CODE COMPLETE`) | `MOCK VERIFIED` | `MOCK VERIFIED` |
| Organisations & Depts | `OrganisationsClient` | `/api/thrive/organisations`, `/departments` | `duplicates.ts` | Supabase + `mock-repo` | `BLOCKED` | `BLOCKED` | `MOCK VERIFIED` | `MOCK VERIFIED` |
| Contacts & WhatsApp | `ContactsClient` | `/api/thrive/contacts` | `duplicates.ts`, `whatsapp.ts` | Supabase + `mock-repo` | `BLOCKED` | `BLOCKED` | `MOCK VERIFIED` | `MOCK VERIFIED` |
| Leads & Attribution | `LeadsClient` | `/api/thrive/leads` | `duplicates.ts`, `crm.ts` | Supabase + `mock-repo` | `BLOCKED` | `BLOCKED` | `MOCK VERIFIED` | `MOCK VERIFIED` |
| Sales Pipeline (9 Stages) | `PipelineClient` | `/api/thrive/opportunities` | `pipeline.ts` | Supabase + `mock-repo` | `BLOCKED` | `BLOCKED` | `MOCK VERIFIED` | `MOCK VERIFIED` |
| Proposals & Approvals | `PipelineClient` | `/api/thrive/proposals` | `canApproveProposal` | Supabase + `mock-repo` | `BLOCKED` | `BLOCKED` | `MOCK VERIFIED` | `MOCK VERIFIED` |
| Training BD | `TrainingBdClient` | `/api/thrive/training-bd` | `canAccessDivision` | Supabase + `mock-repo` | `BLOCKED` | `BLOCKED` | `MOCK VERIFIED` | `MOCK VERIFIED` |
| Project BD | `ProjectBdClient` | `/api/thrive/project-bd` | `canAccessDivision` | Supabase + `mock-repo` | `BLOCKED` | `BLOCKED` | `MOCK VERIFIED` | `MOCK VERIFIED` |
| Activities & Follow-ups | `ActivitiesClient` | `/api/thrive/activities`, `/follow-ups` | `isFollowUpOverdue` | Supabase + `mock-repo` | `BLOCKED` | `BLOCKED` | `MOCK VERIFIED` | `MOCK VERIFIED` |
| Marketing Campaigns | `CampaignsClient` | `/api/thrive/campaigns` | Budget > ₹0 gate | Supabase + `mock-repo` | `BLOCKED` | `BLOCKED` | `MOCK VERIFIED` | `MOCK VERIFIED` |
| Email Designer | `EmailDesignerClient` | `/api/thrive/email-templates` | `html-sanitizer.ts` | Supabase + `mock-repo` | `BLOCKED` | `BLOCKED` | `CODE COMPLETE` | `CODE COMPLETE` |
| Gmail/Outlook & Inbox | `InboxClient` | `/api/thrive/inbox` | `email-limits.ts`, `crypto.ts` | Supabase + `mock-repo` | `BLOCKED` | `BLOCKED` | `CODE COMPLETE` | `BLOCKED` (`OD-06`) |
| Poster Studio | `PosterStudioClient` | `/api/thrive/creatives` | `upload-policy.ts` | Supabase + `mock-repo` | `BLOCKED` | `BLOCKED` | `MOCK VERIFIED` | `MOCK VERIFIED` |
| Landing Pages & Forms | `LandingBuilderClient` | `/api/thrive/landing-pages`, `/api/public/forms/[slug]` | `rate-limit.ts` | Supabase + `mock-repo` | `BLOCKED` | `BLOCKED` | `MOCK VERIFIED` | `MOCK VERIFIED` |
| Social & Ads | `SocialAdsClient` | `/api/thrive/social-ads` | Budget approval | Supabase + `mock-repo` | `BLOCKED` | `BLOCKED` | `MOCK VERIFIED` | `MOCK VERIFIED` |
| Telegram Bot & Mini App | `/tg` | `/api/webhooks/telegram`, `/api/tg/auth/verify` | `init-data.ts` | Env + Supabase | `BLOCKED` | `CODE COMPLETE` | `MOCK VERIFIED` | `BLOCKED` (`OD-07`) |
| Analytics & Revenue | `AnalyticsClient` | `/api/thrive/analytics/summary` | `revenue.ts` | Supabase + `mock-repo` | `BLOCKED` | `BLOCKED` | `MOCK VERIFIED` | `MOCK VERIFIED` |
| User & Role Admin | `AdminUsersClient` | `/api/thrive/admin/users` | `matrix.ts`, `auth.ts` | Supabase + `mock-repo` | `BLOCKED` | `BLOCKED` | `MOCK VERIFIED` | `MOCK VERIFIED` |

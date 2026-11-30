import crypto from "crypto";
import type { BusinessDivision, ThriveRole, ThriveUserContext, UserStatus } from "@/lib/rbac/types";
import type { OpportunityStage } from "@/lib/sales/pipeline";

export interface MockUserRow {
  id: string;
  email: string;
  full_name: string;
  role: ThriveRole;
  division: BusinessDivision;
  status: UserStatus;
  created_at: string;
}

export interface MockOrgRow {
  id: string;
  name: string;
  org_type: string;
  industry: string | null;
  website: string | null;
  normalised_domain: string | null;
  official_email: string | null;
  phone: string | null;
  city: string | null;
  state: string | null;
  division_scope: string;
  lifecycle_status: string;
  owner_id: string;
  created_at: string;
}

export interface MockDeptRow {
  id: string;
  organisation_id: string;
  name: string;
  head_name: string | null;
  email: string | null;
  owner_id: string;
  created_at: string;
}

export interface MockContactRow {
  id: string;
  full_name: string;
  organisation_id: string | null;
  department_id: string | null;
  designation: string | null;
  official_email: string | null;
  mobile_number: string | null;
  whatsapp_number: string | null;
  lifecycle_status: string;
  owner_id: string;
  created_at: string;
}

export interface MockLeadRow {
  id: string;
  title: string;
  organisation_id: string | null;
  contact_id: string | null;
  intake_email: string | null;
  intake_phone: string | null;
  needs_master_linking: boolean;
  original_lead_source_id: string;
  latest_lead_source_id: string;
  business_division: "Training BD" | "Project BD" | "Unassigned";
  service_interest: string[];
  status: "New" | "Assigned" | "Contacted" | "Qualified" | "Converted" | "Disqualified";
  temperature: "Hot" | "Warm" | "Cold";
  estimated_deal_value: number | null;
  owner_id: string;
  last_activity_at: string;
  created_at: string;
}

export interface MockOpportunityRow {
  id: string;
  name: string;
  organisation_id: string | null;
  primary_contact_id: string | null;
  lead_id: string | null;
  parent_opportunity_id: string | null;
  business_division: "Training BD" | "Project BD";
  stage: OpportunityStage;
  probability_pct: number;
  estimated_deal_value: number | null;
  final_deal_value: number | null;
  actual_close_date: string | null;
  lost_reason_id: string | null;
  requirements_summary: string | null;
  institutional_gate_passed: boolean;
  technical_feasibility_status: "Pending" | "Approved" | "Rejected";
  owner_id: string;
  created_at: string;
}

export interface MockProposalRow {
  id: string;
  opportunity_id: string;
  proposal_number: string;
  status: "Draft" | "Internal Review" | "Approved" | "Sent" | "Rejected";
  commercial_value: number;
  discount_pct: number;
  scope_summary: string;
  payment_terms: string | null;
  version: number;
  created_by: string;
  approved_by: string | null;
  created_at: string;
}

export interface MockFollowUpRow {
  id: string;
  title: string;
  business_division: "Marketing" | "CRM" | "Sales" | "Training BD" | "Project BD";
  due_at: string;
  priority: "Low" | "Normal" | "High" | "Urgent";
  status: "Pending" | "Completed" | "Cancelled";
  completion_outcome: string | null;
  lead_id: string | null;
  opportunity_id: string | null;
  contact_id: string | null;
  assigned_user_id: string;
  created_at: string;
}

export interface MockActivityRow {
  id: string;
  activity_type: "Call" | "Meeting" | "Email" | "Demo" | "Note";
  subject: string;
  notes: string | null;
  business_division: "Marketing" | "CRM" | "Sales" | "Training BD" | "Project BD";
  occurred_at: string;
  owner_id: string;
  created_at: string;
}

export interface MockCampaignRow {
  id: string;
  campaign_code: string;
  name: string;
  objective: string;
  business_division: "Training BD" | "Project BD" | "Cross-Division";
  status: "Planned" | "Approved" | "Active" | "Paused" | "Completed";
  planned_budget: number;
  actual_spend: number;
  start_date: string;
  owner_id: string;
  created_at: string;
}

export interface MockEmailTemplateRow {
  id: string;
  name: string;
  subject: string;
  mjml_source: string;
  compiled_html: string;
  owner_id: string;
  created_at: string;
}

export interface MockInboxMessageRow {
  id: string;
  direction: "inbound" | "outbound";
  from_email: string;
  to_email: string;
  subject: string;
  body_text: string;
  contact_id: string | null;
  owner_id: string;
  created_at: string;
}

export interface MockCreativeRow {
  id: string;
  title: string;
  category: string;
  canvas_json: Record<string, unknown>;
  asset_size_bytes: number;
  owner_id: string;
  created_at: string;
}

export interface MockLandingPageRow {
  id: string;
  title: string;
  slug: string;
  status: "draft" | "published" | "archived";
  version: number;
  html_content: string;
  form_enabled: boolean;
  owner_id: string;
  created_at: string;
}

export interface MockLandingSubmissionRow {
  id: string;
  landing_page_id: string;
  full_name: string;
  email: string | null;
  mobile: string | null;
  organisation: string | null;
  consent_enquiry: boolean;
  consent_marketing: boolean;
  created_at: string;
}

export interface MockSocialPostRow {
  id: string;
  platform: "LinkedIn" | "Instagram" | "YouTube" | "X";
  title: string;
  caption: string;
  scheduled_for: string;
  status: "Draft" | "Approved" | "Published";
  owner_id: string;
  created_at: string;
}

export interface MockAdCampaignRow {
  id: string;
  platform: "Meta Ads" | "Google Ads" | "LinkedIn Ads";
  name: string;
  budget: number;
  spend: number;
  impressions: number;
  clicks: number;
  leads_generated: number;
  status: "Pending Approval" | "Active" | "Paused";
  owner_id: string;
  created_at: string;
}

export interface MockStore {
  users: MockUserRow[];
  organisations: MockOrgRow[];
  departments: MockDeptRow[];
  contacts: MockContactRow[];
  leads: MockLeadRow[];
  leadSources: Array<{ id: string; name: string }>;
  lostReasons: Array<{ id: string; label: string }>;
  opportunities: MockOpportunityRow[];
  proposals: MockProposalRow[];
  trainingProgrammes: Array<{
    id: string;
    programme_code: string;
    name: string;
    category: string;
    subject_area: string;
    delivery_mode: string;
    indicative_price: number;
    is_active: boolean;
  }>;
  projectServices: Array<{
    id: string;
    service_code: string;
    name: string;
    category: string;
    description: string;
    indicative_timeline: string;
    is_active: boolean;
  }>;
  projectPartners: Array<{
    id: string;
    name: string;
    specialty: string;
    status: "Active" | "Inactive";
  }>;
  activities: MockActivityRow[];
  followUps: MockFollowUpRow[];
  campaigns: MockCampaignRow[];
  emailTemplates: MockEmailTemplateRow[];
  inboxMessages: MockInboxMessageRow[];
  suppressionList: Array<{ email: string; reason: string; created_at: string }>;
  creatives: MockCreativeRow[];
  landingPages: MockLandingPageRow[];
  landingSubmissions: MockLandingSubmissionRow[];
  socialPosts: MockSocialPostRow[];
  adCampaigns: MockAdCampaignRow[];
  integrations: {
    gmailConnected: boolean;
    outlookConnected: boolean;
    telegramBotConnected: boolean;
    telegramNotificationsEnabled: boolean;
    whatsappDefaultPrefix: string;
    dailyEmailCap: number;
  };
}

export const E2E_TEST_USERS: Record<ThriveRole, ThriveUserContext> = {
  super_admin: {
    id: "11111111-1111-4111-8111-111111111101",
    email: "admin@kvjanalytics.test",
    fullName: "Asha Admin",
    role: "super_admin",
    division: "Admin",
    status: "active",
  },
  ceo_management: {
    id: "11111111-1111-4111-8111-111111111102",
    email: "ceo@kvjanalytics.test",
    fullName: "Vikram CEO",
    role: "ceo_management",
    division: "Management",
    status: "active",
  },
  sales: {
    id: "11111111-1111-4111-8111-111111111103",
    email: "sales@kvjanalytics.test",
    fullName: "Riya Sales",
    role: "sales",
    division: "Sales",
    status: "active",
  },
  training_bd: {
    id: "11111111-1111-4111-8111-111111111104",
    email: "training@kvjanalytics.test",
    fullName: "Kiran TrainingBD",
    role: "training_bd",
    division: "Training BD",
    status: "active",
  },
  project_bd: {
    id: "11111111-1111-4111-8111-111111111105",
    email: "project@kvjanalytics.test",
    fullName: "Arjun ProjectBD",
    role: "project_bd",
    division: "Project BD",
    status: "active",
  },
  marketing: {
    id: "11111111-1111-4111-8111-111111111106",
    email: "marketing@kvjanalytics.test",
    fullName: "Meera Marketing",
    role: "marketing",
    division: "Marketing",
    status: "active",
  },
};

function createInitialMockStore(): MockStore {
  const now = new Date().toISOString();
  const org1Id = "22222222-2222-4222-8222-222222222201";
  const org2Id = "22222222-2222-4222-8222-222222222202";
  const contact1Id = "33333333-3333-4333-8333-333333333301";
  const src1Id = "44444444-4444-4444-8444-444444444401";
  const src2Id = "44444444-4444-4444-8444-444444444402";
  const opp1Id = "55555555-5555-4555-8555-555555555501";
  const lp1Id = "66666666-6666-4666-8666-666666666601";

  return {
    users: Object.values(E2E_TEST_USERS).map((u) => ({
      id: u.id,
      email: u.email,
      full_name: u.fullName,
      role: u.role,
      division: u.division,
      status: u.status,
      created_at: now,
    })),
    organisations: [
      {
        id: org1Id,
        name: "National Institute of Data Science",
        org_type: "University",
        industry: "Higher Education",
        website: "https://nids.edu.in",
        normalised_domain: "nids.edu.in",
        official_email: "dean@nids.edu.in",
        phone: "+91-9876543210",
        city: "Bengaluru",
        state: "Karnataka",
        division_scope: "Training BD",
        lifecycle_status: "Active",
        owner_id: E2E_TEST_USERS.training_bd.id,
        created_at: now,
      },
      {
        id: org2Id,
        name: "Apex Retail Analytics Pvt Ltd",
        org_type: "Corporate Company",
        industry: "Retail",
        website: "https://apexretail.in",
        normalised_domain: "apexretail.in",
        official_email: "ops@apexretail.in",
        phone: "+91-9811122233",
        city: "Mumbai",
        state: "Maharashtra",
        division_scope: "Project BD",
        lifecycle_status: "Active",
        owner_id: E2E_TEST_USERS.project_bd.id,
        created_at: now,
      },
    ],
    departments: [
      {
        id: "22222222-2222-4222-8222-222222222301",
        organisation_id: org1Id,
        name: "School of Computing",
        head_name: "Dr. S. Rao",
        email: "computing@nids.edu.in",
        owner_id: E2E_TEST_USERS.training_bd.id,
        created_at: now,
      },
    ],
    contacts: [
      {
        id: contact1Id,
        full_name: "Dr. Ananya Menon",
        organisation_id: org1Id,
        department_id: "22222222-2222-4222-8222-222222222301",
        designation: "Dean of Academics",
        official_email: "ananya.menon@nids.edu.in",
        mobile_number: "+919876543210",
        whatsapp_number: "+919876543210",
        lifecycle_status: "Active",
        owner_id: E2E_TEST_USERS.training_bd.id,
        created_at: now,
      },
    ],
    leadSources: [
      { id: src1Id, name: "Inbound Website Form" },
      { id: src2Id, name: "Campus Outreach" },
    ],
    lostReasons: [
      { id: "77777777-7777-4777-8777-777777777701", label: "Budget Constraint" },
      { id: "77777777-7777-4777-8777-777777777702", label: "Timeline Deferred" },
    ],
    leads: [
      {
        id: "88888888-8888-4888-8888-888888888801",
        title: "NIDS Summer Data Analytics Bootcamp",
        organisation_id: org1Id,
        contact_id: contact1Id,
        intake_email: "ananya.menon@nids.edu.in",
        intake_phone: "+919876543210",
        needs_master_linking: false,
        original_lead_source_id: src1Id,
        latest_lead_source_id: src1Id,
        business_division: "Training BD",
        service_interest: ["Power BI Bootcamp"],
        status: "Assigned",
        temperature: "Hot",
        estimated_deal_value: 250000,
        owner_id: E2E_TEST_USERS.training_bd.id,
        last_activity_at: now,
        created_at: now,
      },
    ],
    opportunities: [
      {
        id: opp1Id,
        name: "NIDS Annual Analytics Training",
        organisation_id: org1Id,
        primary_contact_id: contact1Id,
        lead_id: null,
        parent_opportunity_id: null,
        business_division: "Training BD",
        stage: "Qualification",
        probability_pct: 10,
        estimated_deal_value: 320000,
        final_deal_value: null,
        actual_close_date: null,
        lost_reason_id: null,
        requirements_summary: "120 final-year students, 6-week hybrid SQL + Power BI track",
        institutional_gate_passed: true,
        technical_feasibility_status: "Pending",
        owner_id: E2E_TEST_USERS.training_bd.id,
        created_at: now,
      },
    ],
    proposals: [
      {
        id: "99999999-9999-4999-8999-999999999901",
        opportunity_id: opp1Id,
        proposal_number: "PRP-2026-001",
        status: "Internal Review",
        commercial_value: 320000,
        discount_pct: 5,
        scope_summary: "6-week campus analytics cohort with capstone assessment",
        payment_terms: "50% advance, 50% on completion",
        version: 1,
        created_by: E2E_TEST_USERS.training_bd.id,
        approved_by: null,
        created_at: now,
      },
    ],
    trainingProgrammes: [
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
        programme_code: "TRN-PBI-101",
        name: "Applied Business Intelligence & Power BI",
        category: "Professional Programme",
        subject_area: "Business Intelligence",
        delivery_mode: "Hybrid",
        indicative_price: 180000,
        is_active: true,
      },
      {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
        programme_code: "TRN-PYD-201",
        name: "Python & SQL for Data Engineering",
        category: "Campus Bootcamp",
        subject_area: "Data Engineering",
        delivery_mode: "On-Campus",
        indicative_price: 240000,
        is_active: true,
      },
    ],
    projectServices: [
      {
        id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1",
        service_code: "PRJ-DWH-101",
        name: "Enterprise BI Warehouse & Executive Dashboards",
        category: "Data Architecture",
        description: "End-to-end warehouse modelling, ETL pipelines, and KPI dashboards.",
        indicative_timeline: "8-12 weeks",
        is_active: true,
      },
      {
        id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2",
        service_code: "PRJ-FOR-202",
        name: "Demand Forecasting & Inventory Analytics",
        category: "Applied ML",
        description: "Time-series forecasting pipeline for multi-store retail operations.",
        indicative_timeline: "6-10 weeks",
        is_active: true,
      },
    ],
    projectPartners: [
      {
        id: "cccccccc-cccc-4ccc-8ccc-ccccccccccc1",
        name: "CloudBridge Systems",
        specialty: "Cloud Data Engineering",
        status: "Active",
      },
    ],
    activities: [
      {
        id: "dddddddd-dddd-4ddd-8ddd-ddddddddddd1",
        activity_type: "Meeting",
        subject: "Curriculum Alignment Discovery Call",
        notes: "Reviewed syllabus hours and lab readiness.",
        business_division: "Training BD",
        occurred_at: now,
        owner_id: E2E_TEST_USERS.training_bd.id,
        created_at: now,
      },
    ],
    followUps: [
      {
        id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1",
        title: "Share revised batch calendar with NIDS",
        business_division: "Training BD",
        due_at: new Date(Date.now() + 86_400_000).toISOString(),
        priority: "High",
        status: "Pending",
        completion_outcome: null,
        lead_id: null,
        opportunity_id: opp1Id,
        contact_id: contact1Id,
        assigned_user_id: E2E_TEST_USERS.training_bd.id,
        created_at: now,
      },
    ],
    campaigns: [
      {
        id: "ffffffff-ffff-4fff-8fff-fffffffffff1",
        campaign_code: "CMP-2026-Q3",
        name: "Q3 Campus Analytics Outreach",
        objective: "Generate 40 qualified Training BD campus leads",
        business_division: "Training BD",
        status: "Active",
        planned_budget: 0,
        actual_spend: 0,
        start_date: "2026-11-01",
        owner_id: E2E_TEST_USERS.marketing.id,
        created_at: now,
      },
    ],
    emailTemplates: [
      {
        id: "12121212-1212-4121-8121-121212121201",
        name: "Campus Partnership Intro",
        subject: "Industry-Ready Data Analytics Cohorts for {{organisation}}",
        mjml_source: `<mjml><mj-body><mj-section><mj-column><mj-text font-size="18px" font-weight="bold">KVJ Analytics × {{organisation}}</mj-text><mj-text>Explore our applied analytics curriculum.</mj-text></mj-column></mj-section></mj-body></mjml>`,
        compiled_html: `<div style="font-family:sans-serif;padding:24px;"><h2>KVJ Analytics × {{organisation}}</h2><p>Explore our applied analytics curriculum.</p></div>`,
        owner_id: E2E_TEST_USERS.marketing.id,
        created_at: now,
      },
    ],
    inboxMessages: [
      {
        id: "13131313-1313-4131-8131-131313131301",
        direction: "outbound",
        from_email: "training@kvjanalytics.test",
        to_email: "ananya.menon@nids.edu.in",
        subject: "Syllabus & Cohort Proposal — NIDS",
        body_text: "Dear Dr. Menon, please find the proposed 6-week cohort outline.",
        contact_id: contact1Id,
        owner_id: E2E_TEST_USERS.training_bd.id,
        created_at: now,
      },
    ],
    suppressionList: [
      { email: "optedout@example.test", reason: "unsubscribed", created_at: now },
    ],
    creatives: [
      {
        id: "14141414-1414-4141-8141-141414141401",
        title: "Campus Bootcamp Launch Poster",
        category: "Training BD",
        canvas_json: { version: "6.0.0", objects: [] },
        asset_size_bytes: 1240,
        owner_id: E2E_TEST_USERS.marketing.id,
        created_at: now,
      },
    ],
    landingPages: [
      {
        id: lp1Id,
        title: "Campus Data Analytics Cohort 2026",
        slug: "campus-analytics-2026",
        status: "published",
        version: 1,
        html_content: `<section style="font-family:sans-serif;padding:32px;"><h1>KVJ Analytics Campus Cohort</h1><p>Apply for the 2026 applied data analytics track.</p></section>`,
        form_enabled: true,
        owner_id: E2E_TEST_USERS.marketing.id,
        created_at: now,
      },
    ],
    landingSubmissions: [
      {
        id: "15151515-1515-4151-8151-151515151501",
        landing_page_id: lp1Id,
        full_name: "Prof. Karthik Nair",
        email: "karthik@college.edu.in",
        mobile: "+919900112233",
        organisation: "Southern Tech University",
        consent_enquiry: true,
        consent_marketing: true,
        created_at: now,
      },
    ],
    socialPosts: [
      {
        id: "16161616-1616-4161-8161-161616161601",
        platform: "LinkedIn",
        title: "Why Applied Analytics Labs Matter",
        caption: "Bridging academic theory and real-world BI pipelines.",
        scheduled_for: "2026-12-05T10:00:00Z",
        status: "Approved",
        owner_id: E2E_TEST_USERS.marketing.id,
        created_at: now,
      },
    ],
    adCampaigns: [
      {
        id: "17171717-1717-4171-8171-171717171701",
        platform: "LinkedIn Ads",
        name: "Enterprise BI Decision Makers",
        budget: 25000,
        spend: 12000,
        impressions: 18500,
        clicks: 420,
        leads_generated: 19,
        status: "Active",
        owner_id: E2E_TEST_USERS.marketing.id,
        created_at: now,
      },
    ],
    integrations: {
      gmailConnected: false,
      outlookConnected: false,
      telegramBotConnected: false,
      telegramNotificationsEnabled: true,
      whatsappDefaultPrefix: "+91",
      dailyEmailCap: 50,
    },
  };
}

const globalForMock = globalThis as unknown as {
  __thriveMockStore?: MockStore;
};

export function getMockStore(): MockStore {
  if (!globalForMock.__thriveMockStore) {
    globalForMock.__thriveMockStore = createInitialMockStore();
  }
  return globalForMock.__thriveMockStore;
}

export function resetMockStore(): MockStore {
  globalForMock.__thriveMockStore = createInitialMockStore();
  return globalForMock.__thriveMockStore;
}

export function newUuid(): string {
  return crypto.randomUUID();
}

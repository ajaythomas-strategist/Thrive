export type SegmentKey =
  | "work"
  | "colleges"
  | "courses"
  | "projects"
  | "corporate"
  | "marketing";

export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP" | "AED" | "SGD";

export type UserRole = "admin" | "member";

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  avatarInitials: string;
  avatarColor: string;
  segments: SegmentKey[];
  canViewFinancials: boolean; // Admin & specified members
  active: boolean;
}

/* ===== MASTERS ===== */
export interface CourseMaster {
  id: string;
  name: string;
  code: string;
  category: "Analytics" | "Automation" | "BI & Visualization" | "Programming" | "Office";
  defaultDurationHours: number;
  defaultFee: number;
  color: string;
  active: boolean;
}

export interface DepartmentMaster {
  id: string;
  name: string;
  shortCode: string;
  active: boolean;
}

export interface ChannelMaster {
  id: string;
  name: string;
  color: string;
  type: "Social" | "Paid" | "Outbound" | "Organic" | "Events";
  active: boolean;
}

export interface WorkspaceSettings {
  workspaceName: string;
  companyTagline: string;
  currency: CurrencyCode;
  financialYearStartMonth: number; // 4 = April
  defaultDailyWorkStartHour: number;
  defaultDailyWorkEndHour: number;
}

/* ===== FINANCIALS ===== */
export type FinancialEntryType = "payment" | "expense";

export interface FinancialEntry {
  id: string;
  segment: "colleges" | "courses" | "projects" | "corporate";
  entityId: string; // collegeDealId / batchId / clientProjectId / corporateDealId
  entityLabel: string;
  type: FinancialEntryType;
  category: string; // e.g., "Advance", "Final Installment", "Trainer Fee", "Travel", "Materials", "Ad Spend"
  amount: number;
  date: string; // YYYY-MM-DD
  mode: "UPI" | "NEFT/RTGS" | "Bank Transfer" | "Cash" | "Card" | "Razorpay";
  note?: string;
}

/* ===== WORK: PROJECTS, TASKS & CALENDAR ===== */
export type TaskStatus = "backlog" | "todo" | "in_progress" | "in_review" | "done";
export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface SubTask {
  id: string;
  title: string;
  done: boolean;
}

export interface TaskComment {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface WorkTask {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  segment: SegmentKey;
  projectRef?: string;
  assigneeId: string;
  dueDate: string; // YYYY-MM-DD
  estimatedHours: number;
  labels: string[];
  subtasks: SubTask[];
  comments: TaskComment[];
}

export interface InternalProject {
  id: string;
  name: string;
  segment: SegmentKey;
  ownerId: string;
  status: "planning" | "active" | "on_hold" | "completed";
  progress: number;
  dueDate: string;
  description: string;
  color: string;
}

export type CalendarEventType = "event" | "task" | "follow_up" | "training" | "content";

export interface CalendarEvent {
  id: string;
  title: string;
  type: CalendarEventType;
  segment: SegmentKey;
  date: string; // YYYY-MM-DD
  startHour: number; // e.g., 10 or 10.5 for 10:30
  durationHours: number; // e.g., 1, 1.5, 2
  assigneeId: string;
  description?: string;
  location?: string;
  completed?: boolean;
  linkedEntityId?: string;
}

/* ===== COLLEGES SEGMENT ===== */
export type CollegePipelineStage =
  | "prospect"
  | "contacted"
  | "proposal"
  | "follow_up"
  | "confirmed"
  | "active"
  | "completed"
  | "not_interested"
  | "lost";

export type CollegeActivityType =
  | "intro_email"
  | "followup_email"
  | "call"
  | "whatsapp"
  | "meeting"
  | "proposal"
  | "note";

export interface CollegeActivity {
  id: string;
  type: CollegeActivityType;
  date: string; // YYYY-MM-DD
  summary: string;
  actorId: string;
}

export interface CollegeDepartmentDeal {
  id: string;
  collegeId: string;
  collegeName: string;
  city: string;
  department: string; // e.g., CSE, MBA, Commerce
  contactName: string;
  contactRole: string;
  email?: string;
  phone: string;
  linkedinUrl?: string;
  instagramUrl?: string;
  otherUrl?: string;
  temperature?: "hot" | "warm" | "cold";
  // Optional — often unknown until department is converted past initial outreach!
  courseName?: string;
  expectedValue?: number;
  expectedStudents?: number;
  stage: CollegePipelineStage;
  ownerId: string;
  lastContactedDate?: string;
  nextFollowUpDate: string;
  activities?: CollegeActivity[];
  notes: string;
  lostReason?: string;
  lastUpdated: string;
}

export interface CollegeBatch {
  id: string;
  collegeId: string;
  collegeName: string;
  city: string;
  department: string;
  batchCode: string;
  courseName: string;
  trainerName: string;
  startDate: string;
  endDate: string;
  studentsCount: number;
  totalSessions: number;
  completedSessions: number;
  status: "upcoming" | "ongoing" | "completed";
  totalContractAmount: number;
  notes?: string;
}

export type RenewalStatus =
  | "not_contacted"
  | "reached_out"
  | "proposal_sent"
  | "renewed"
  | "not_interested"
  | "declined";

export interface YoYCollegeRenewal {
  id: string;
  collegeName: string;
  city: string;
  department: string;
  lastYearMonth: number; // 1 = Jan .. 12 = Dec
  lastYearYear: number;
  lastYearCourse: string;
  lastYearBatches: number;
  lastYearStudents: number;
  lastYearRevenue: number;
  lastYearProfit: number;
  contactName: string;
  phone: string;
  ownerId: string;
  renewalStatus: RenewalStatus;
  nextFollowUpDate: string;
  notes: string;
  lostReason?: string;
}

/* ===== ONLINE & IN-OFFICE COURSES SEGMENT ===== */
export type StudentLeadStage = string;
export type TrainingMode = "online" | "in_office" | "hybrid";

export interface LeadStageMaster {
  id: string;
  key: string;
  label: string;
  color: string; // hex
  isEnrolled?: boolean;
  isNegative?: boolean; // Lost / Not Interested — prompts for reason note
}

export interface StudentPayment {
  id: string;
  amount: number;
  date: string; // YYYY-MM-DD
  mode: "UPI" | "Bank Transfer" | "NEFT/RTGS" | "Cash" | "Card" | "Razorpay";
  note?: string;
}

export interface CourseStudentLead {
  id: string;
  name: string;
  phone: string;
  email: string;
  courseName: string;
  mode: TrainingMode;
  source: string; // Instagram, Meta Ads, Referral, etc.
  stage: StudentLeadStage;
  batchId?: string;
  ownerId: string;
  courseFee: number;
  discount: number;
  amountPaid: number;
  payments?: StudentPayment[];
  nextFollowUpDate: string;
  notes: string;
  lostReason?: string;
  enrolledDate?: string;
  attendancePct?: number;
}

export interface CourseBatch {
  id: string;
  batchCode: string;
  courseName: string;
  mode: TrainingMode;
  trainerName: string;
  startDate: string;
  endDate: string;
  schedule: string; // e.g., "Mon-Fri • 7:00 PM - 8:30 PM"
  capacity: number;
  enrolledCount: number;
  progressPct: number;
  status: "upcoming" | "ongoing" | "completed";
  totalExpenses: number;
}

/* ===== CLIENT ANALYTICS & AUTOMATION PROJECTS ===== */
export type ClientProjectStage =
  | "lead"
  | "discovery"
  | "proposal"
  | "negotiation"
  | "in_progress"
  | "review"
  | "delivered"
  | "closed"
  | "lost";

export interface ClientProject {
  id: string;
  clientName: string;
  projectTitle: string;
  serviceType:
    | "Power BI Dashboard"
    | "Excel Automation"
    | "SQL / ETL Pipeline"
    | "Reports Automation"
    | "Custom Analytics";
  contactName: string;
  phone: string;
  stage: ClientProjectStage;
  ownerId: string;
  contractValue: number;
  progressPct: number;
  dueDate: string;
  nextFollowUpDate: string;
  milestonesTotal: number;
  milestonesDone: number;
  notes: string;
}

/* ===== CORPORATE TRAININGS ===== */
export type CorporateStage =
  | "prospect"
  | "contacted"
  | "needs_analysis"
  | "proposal"
  | "confirmed"
  | "delivering"
  | "completed"
  | "lost";

export interface CorporateDeal {
  id: string;
  companyName: string;
  industry: string;
  city: string;
  contactName: string;
  contactRole: string;
  phone: string;
  topic: string;
  mode: TrainingMode;
  participants: number;
  stage: CorporateStage;
  ownerId: string;
  contractValue: number;
  trainingDates: string;
  progressPct: number;
  nextFollowUpDate: string;
  notes: string;
}

/* ===== MARKETING & SOCIAL MEDIA CONTENT PLANNER ===== */
export type CampaignStatus = "draft" | "scheduled" | "live" | "paused" | "completed";

export interface MarketingCampaign {
  id: string;
  name: string;
  segment: "colleges" | "courses" | "projects" | "corporate";
  channel: string;
  status: CampaignStatus;
  ownerId: string;
  startDate: string;
  endDate: string;
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  leads: number;
  conversions: number;
  revenueGenerated: number;
  goal: string;
}

export type SocialPlatform =
  | "Instagram"
  | "LinkedIn"
  | "YouTube"
  | "Facebook"
  | "X"
  | "WhatsApp";

export type SocialFormat =
  | "Reel"
  | "Carousel"
  | "Static Post"
  | "Short / Video"
  | "Story"
  | "Article";

export type ContentStage =
  | "idea"
  | "scripting"
  | "design"
  | "review"
  | "scheduled"
  | "published";

export interface SocialContentItem {
  id: string;
  title: string;
  platform: SocialPlatform;
  format: SocialFormat;
  segment: "colleges" | "courses" | "projects" | "corporate";
  stage: ContentStage;
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // e.g., "18:30"
  assigneeId: string;
  hook: string;
  caption: string;
  hashtags: string;
  cta: string;
  assetUrl?: string;
  publishedUrl?: string;
}

/* ===== ROOT STORE STATE ===== */
export interface ThriveStoreData {
  settings: WorkspaceSettings;
  activeUserId: string; // Switchable preview user to test Admin vs Member financial access
  team: TeamMember[];
  coursesMaster: CourseMaster[];
  departmentsMaster: DepartmentMaster[];
  channelsMaster: ChannelMaster[];
  courseLeadStages: LeadStageMaster[];
  internalProjects: InternalProject[];
  tasks: WorkTask[];
  calendarEvents: CalendarEvent[];
  collegeDeals: CollegeDepartmentDeal[];
  collegeBatches: CollegeBatch[];
  yoyRenewals: YoYCollegeRenewal[];
  courseLeads: CourseStudentLead[];
  courseBatches: CourseBatch[];
  clientProjects: ClientProject[];
  corporateDeals: CorporateDeal[];
  financialEntries: FinancialEntry[];
  campaigns: MarketingCampaign[];
  socialContent: SocialContentItem[];
}

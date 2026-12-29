import type { ThriveStoreData } from "@/types/domain";

export const INITIAL_STORE_DATA: ThriveStoreData = {
  settings: {
    workspaceName: "Thrive Analytics",
    companyTagline: "Data Analytics, Reports Automation & Practical Training",
    currency: "INR",
    financialYearStartMonth: 4,
    defaultDailyWorkStartHour: 8,
    defaultDailyWorkEndHour: 20,
  },
  activeUserId: "",
  team: [],

  // Empty defaults so cleared workspaces never flash dummy seed rows
  coursesMaster: [],
  departmentsMaster: [],
  channelsMaster: [],

  courseLeadStages: [
    { id: "ls-new", key: "new", label: "New Lead", color: "#75847B" },
    { id: "ls-coun", key: "counseling", label: "Counseling", color: "#268C83" },
    { id: "ls-demo", key: "demo", label: "Demo Scheduled", color: "#2B7A78" },
    { id: "ls-fup", key: "follow_up", label: "Follow-Up", color: "#D5A642" },
    { id: "ls-enr", key: "enrolled", label: "Enrolled ✓", color: "#174C3C", isEnrolled: true },
    { id: "ls-ni", key: "not_interested", label: "Not Interested", color: "#D97745", isNegative: true },
    { id: "ls-lost", key: "lost", label: "Lost", color: "#B85C5C", isNegative: true },
  ],

  // Clean workspace — all transactional/dummy records removed
  internalProjects: [],
  tasks: [],
  calendarEvents: [],
  collegeDeals: [],
  collegeBatches: [],
  yoyRenewals: [],
  courseBatches: [],
  courseLeads: [],
  clientProjects: [],
  corporateDeals: [],
  financialEntries: [],
  campaigns: [],
  socialContent: [],
};

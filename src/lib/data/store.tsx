"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { INITIAL_STORE_DATA } from "@/lib/data/mock/seed";
import type {
  ThriveStoreData,
  WorkspaceSettings,
  TeamMember,
  CourseMaster,
  DepartmentMaster,
  ChannelMaster,
  WorkTask,
  TaskStatus,
  InternalProject,
  CalendarEvent,
  CollegeDepartmentDeal,
  CollegePipelineStage,
  CollegeActivity,
  CollegeBatch,
  YoYCollegeRenewal,
  RenewalStatus,
  CourseStudentLead,
  StudentLeadStage,
  StudentPayment,
  LeadStageMaster,
  CourseBatch,
  ClientProject,
  ClientProjectStage,
  CorporateDeal,
  CorporateStage,
  FinancialEntry,
  MarketingCampaign,
  SocialContentItem,
  ContentStage,
} from "@/types/domain";
import { uid } from "@/lib/utils";

const STORAGE_KEY = "thrive-store-v4";

interface ThriveContextValue {
  data: ThriveStoreData;
  activeUser: TeamMember;
  canViewFinancials: boolean;
  isAdmin: boolean;
  hydrated: boolean;
  // User / settings / masters
  setActiveUser: (userId: string) => void;
  updateSettings: (patch: Partial<WorkspaceSettings>) => void;
  resetDemoData: () => void;
  toggleMemberFinancialAccess: (memberId: string) => void;
  updateMemberRole: (memberId: string, role: "admin" | "member") => void;
  updateTeamMember: (memberId: string, patch: Partial<TeamMember>) => void;
  deleteTeamMember: (memberId: string) => void;
  addTeamMember: (member: Omit<TeamMember, "id">) => void;
  addCourseMaster: (course: Omit<CourseMaster, "id">) => void;
  updateCourseMaster: (id: string, patch: Partial<CourseMaster>) => void;
  deleteCourseMaster: (id: string) => void;
  addDepartmentMaster: (dept: Omit<DepartmentMaster, "id">) => void;
  deleteDepartmentMaster: (id: string) => void;
  addChannelMaster: (ch: Omit<ChannelMaster, "id">) => void;
  deleteChannelMaster: (id: string) => void;
  // Work: tasks, projects, calendar
  addTask: (task: Omit<WorkTask, "id" | "subtasks" | "comments">) => void;
  updateTask: (id: string, patch: Partial<WorkTask>) => void;
  moveTaskStatus: (id: string, status: TaskStatus) => void;
  deleteTask: (id: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  addSubtask: (taskId: string, title: string) => void;
  addTaskComment: (taskId: string, text: string) => void;
  addInternalProject: (proj: Omit<InternalProject, "id">) => void;
  addCalendarEvent: (ev: Omit<CalendarEvent, "id">) => void;
  updateCalendarEvent: (id: string, patch: Partial<CalendarEvent>) => void;
  deleteCalendarEvent: (id: string) => void;
  // Colleges
  addCollegeDeal: (deal: Omit<CollegeDepartmentDeal, "id" | "lastUpdated">) => void;
  updateCollegeDeal: (id: string, patch: Partial<CollegeDepartmentDeal>) => void;
  deleteCollegeDeal: (id: string) => void;
  logCollegeActivity: (
    dealId: string,
    activity: Omit<CollegeActivity, "id" | "actorId">,
    nextFollowUpDate?: string,
    autoStage?: CollegePipelineStage
  ) => void;
  moveCollegeDealStage: (id: string, stage: CollegePipelineStage) => void;
  addCollegeBatch: (batch: Omit<CollegeBatch, "id">) => void;
  updateCollegeBatch: (id: string, patch: Partial<CollegeBatch>) => void;
  deleteCollegeBatch: (id: string) => void;
  updateYoYRenewal: (id: string, patch: Partial<YoYCollegeRenewal>) => void;
  deleteYoYRenewal: (id: string) => void;
  setRenewalStatus: (id: string, status: RenewalStatus) => void;
  addYoYRenewal: (item: Omit<YoYCollegeRenewal, "id">) => void;
  // Courses
  addCourseLead: (lead: Omit<CourseStudentLead, "id">) => void;
  updateCourseLead: (id: string, patch: Partial<CourseStudentLead>) => void;
  deleteCourseLead: (id: string) => void;
  moveCourseLeadStage: (id: string, stage: StudentLeadStage) => void;
  recordStudentPayment: (leadId: string, payment: Omit<StudentPayment, "id">) => void;
  deleteStudentPayment: (leadId: string, paymentId: string) => void;
  addCourseLeadStage: (stage: Omit<LeadStageMaster, "id">) => void;
  deleteCourseLeadStage: (id: string) => void;
  addCourseBatch: (batch: Omit<CourseBatch, "id">) => void;
  updateCourseBatch: (id: string, patch: Partial<CourseBatch>) => void;
  // Client Projects
  addClientProject: (proj: Omit<ClientProject, "id">) => void;
  updateClientProject: (id: string, patch: Partial<ClientProject>) => void;
  deleteClientProject: (id: string) => void;
  moveClientProjectStage: (id: string, stage: ClientProjectStage) => void;
  // Corporate
  addCorporateDeal: (deal: Omit<CorporateDeal, "id">) => void;
  updateCorporateDeal: (id: string, patch: Partial<CorporateDeal>) => void;
  deleteCorporateDeal: (id: string) => void;
  moveCorporateDealStage: (id: string, stage: CorporateStage) => void;
  // Financials
  addFinancialEntry: (entry: Omit<FinancialEntry, "id">) => void;
  deleteFinancialEntry: (id: string) => void;
  // Marketing & Social Content Planner
  addCampaign: (c: Omit<MarketingCampaign, "id">) => void;
  updateCampaign: (id: string, patch: Partial<MarketingCampaign>) => void;
  deleteCampaign: (id: string) => void;
  addSocialContent: (item: Omit<SocialContentItem, "id">) => void;
  updateSocialContent: (id: string, patch: Partial<SocialContentItem>) => void;
  moveSocialContentStage: (id: string, stage: ContentStage) => void;
  deleteSocialContent: (id: string) => void;
}

const ThriveContext = createContext<ThriveContextValue | null>(null);

export function ThriveProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<ThriveStoreData>(INITIAL_STORE_DATA);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as ThriveStoreData;
          if (parsed && parsed.settings && Array.isArray(parsed.team)) {
            // Backfill newly introduced masters seamlessly for existing localStorage users
            setData({
              ...INITIAL_STORE_DATA,
              ...parsed,
              courseLeadStages:
                Array.isArray(parsed.courseLeadStages) && parsed.courseLeadStages.length > 0
                  ? parsed.courseLeadStages
                  : INITIAL_STORE_DATA.courseLeadStages,
            });
          }
        }
      } catch {
        // ignore corrupted storage
      } finally {
        setHydrated(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore quota errors
    }
  }, [data, hydrated]);

  const activeUser =
    data.team.find((m) => m.id === data.activeUserId) ?? data.team[0];
  const isAdmin = activeUser.role === "admin";
  const canViewFinancials = isAdmin || activeUser.canViewFinancials;

  const update = useCallback(
    (updater: (prev: ThriveStoreData) => ThriveStoreData) => {
      setData(updater);
    },
    []
  );

  const value: ThriveContextValue = {
    data,
    activeUser,
    canViewFinancials,
    isAdmin,
    hydrated,
    setActiveUser: (userId) => update((p) => ({ ...p, activeUserId: userId })),
    updateSettings: (patch) =>
      update((p) => ({ ...p, settings: { ...p.settings, ...patch } })),
    resetDemoData: () => {
      setData(INITIAL_STORE_DATA);
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {}
    },
    toggleMemberFinancialAccess: (memberId) =>
      update((p) => ({
        ...p,
        team: p.team.map((m) =>
          m.id === memberId && m.role !== "admin"
            ? { ...m, canViewFinancials: !m.canViewFinancials }
            : m
        ),
      })),
    updateMemberRole: (memberId, role) =>
      update((p) => ({
        ...p,
        team: p.team.map((m) =>
          m.id === memberId
            ? { ...m, role, canViewFinancials: role === "admin" ? true : m.canViewFinancials }
            : m
        ),
      })),
    updateTeamMember: (memberId, patch) =>
      update((p) => ({
        ...p,
        team: p.team.map((m) => (m.id === memberId ? { ...m, ...patch } : m)),
      })),
    deleteTeamMember: (memberId) =>
      update((p) => ({
        ...p,
        team: p.team.filter((m) => m.id !== memberId),
      })),
    addTeamMember: (member) =>
      update((p) => ({
        ...p,
        team: [...p.team, { ...member, id: uid("u") }],
      })),
    addCourseMaster: (course) =>
      update((p) => ({
        ...p,
        coursesMaster: [...p.coursesMaster, { ...course, id: uid("crs") }],
      })),
    updateCourseMaster: (id, patch) =>
      update((p) => ({
        ...p,
        coursesMaster: p.coursesMaster.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      })),
    deleteCourseMaster: (id) =>
      update((p) => ({
        ...p,
        coursesMaster: p.coursesMaster.filter((c) => c.id !== id),
      })),
    addDepartmentMaster: (dept) =>
      update((p) => ({
        ...p,
        departmentsMaster: [...p.departmentsMaster, { ...dept, id: uid("d") }],
      })),
    deleteDepartmentMaster: (id) =>
      update((p) => ({
        ...p,
        departmentsMaster: p.departmentsMaster.filter((d) => d.id !== id),
      })),
    addChannelMaster: (ch) =>
      update((p) => ({
        ...p,
        channelsMaster: [...p.channelsMaster, { ...ch, id: uid("ch") }],
      })),
    deleteChannelMaster: (id) =>
      update((p) => ({
        ...p,
        channelsMaster: p.channelsMaster.filter((c) => c.id !== id),
      })),

    addTask: (task) =>
      update((p) => ({
        ...p,
        tasks: [{ ...task, id: uid("t"), subtasks: [], comments: [] }, ...p.tasks],
      })),
    updateTask: (id, patch) =>
      update((p) => ({
        ...p,
        tasks: p.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      })),
    moveTaskStatus: (id, status) =>
      update((p) => ({
        ...p,
        tasks: p.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
      })),
    deleteTask: (id) =>
      update((p) => ({ ...p, tasks: p.tasks.filter((t) => t.id !== id) })),
    toggleSubtask: (taskId, subtaskId) =>
      update((p) => ({
        ...p,
        tasks: p.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                subtasks: t.subtasks.map((s) =>
                  s.id === subtaskId ? { ...s, done: !s.done } : s
                ),
              }
            : t
        ),
      })),
    addSubtask: (taskId, title) =>
      update((p) => ({
        ...p,
        tasks: p.tasks.map((t) =>
          t.id === taskId
            ? { ...t, subtasks: [...t.subtasks, { id: uid("st"), title, done: false }] }
            : t
        ),
      })),
    addTaskComment: (taskId, text) =>
      update((p) => ({
        ...p,
        tasks: p.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                comments: [
                  ...t.comments,
                  {
                    id: uid("cm"),
                    authorId: p.activeUserId,
                    text,
                    createdAt: "Just now",
                  },
                ],
              }
            : t
        ),
      })),
    addInternalProject: (proj) =>
      update((p) => ({
        ...p,
        internalProjects: [{ ...proj, id: uid("ip") }, ...p.internalProjects],
      })),
    addCalendarEvent: (ev) =>
      update((p) => ({
        ...p,
        calendarEvents: [...p.calendarEvents, { ...ev, id: uid("ev") }],
      })),
    updateCalendarEvent: (id, patch) =>
      update((p) => ({
        ...p,
        calendarEvents: p.calendarEvents.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      })),
    deleteCalendarEvent: (id) =>
      update((p) => ({
        ...p,
        calendarEvents: p.calendarEvents.filter((e) => e.id !== id),
      })),

    addCollegeDeal: (deal) =>
      update((p) => ({
        ...p,
        collegeDeals: [
          { ...deal, id: uid("cd"), lastUpdated: "2026-12-28" },
          ...p.collegeDeals,
        ],
      })),
    updateCollegeDeal: (id, patch) =>
      update((p) => ({
        ...p,
        collegeDeals: p.collegeDeals.map((d) =>
          d.id === id ? { ...d, ...patch, lastUpdated: "2026-12-28" } : d
        ),
      })),
    deleteCollegeDeal: (id) =>
      update((p) => ({
        ...p,
        collegeDeals: p.collegeDeals.filter((d) => d.id !== id),
      })),
    logCollegeActivity: (dealId, activity, nextFollowUpDate, autoStage) =>
      update((p) => ({
        ...p,
        collegeDeals: p.collegeDeals.map((d) => {
          if (d.id !== dealId) return d;
          const newAct: CollegeActivity = {
            ...activity,
            id: uid("act"),
            actorId: p.activeUserId,
          };
          return {
            ...d,
            activities: [newAct, ...(d.activities ?? [])],
            lastContactedDate: activity.date,
            lastUpdated: activity.date,
            ...(nextFollowUpDate ? { nextFollowUpDate } : {}),
            ...(autoStage ? { stage: autoStage } : {}),
          };
        }),
      })),
    moveCollegeDealStage: (id, stage) =>
      update((p) => ({
        ...p,
        collegeDeals: p.collegeDeals.map((d) =>
          d.id === id ? { ...d, stage, lastUpdated: "2026-12-28" } : d
        ),
      })),
    addCollegeBatch: (batch) =>
      update((p) => ({
        ...p,
        collegeBatches: [{ ...batch, id: uid("cb") }, ...p.collegeBatches],
      })),
    updateCollegeBatch: (id, patch) =>
      update((p) => ({
        ...p,
        collegeBatches: p.collegeBatches.map((b) =>
          b.id === id ? { ...b, ...patch } : b
        ),
      })),
    deleteCollegeBatch: (id) =>
      update((p) => ({
        ...p,
        collegeBatches: p.collegeBatches.filter((b) => b.id !== id),
      })),
    updateYoYRenewal: (id, patch) =>
      update((p) => ({
        ...p,
        yoyRenewals: p.yoyRenewals.map((r) => (r.id === id ? { ...r, ...patch } : r)),
      })),
    deleteYoYRenewal: (id) =>
      update((p) => ({
        ...p,
        yoyRenewals: p.yoyRenewals.filter((r) => r.id !== id),
      })),
    setRenewalStatus: (id, renewalStatus) =>
      update((p) => ({
        ...p,
        yoyRenewals: p.yoyRenewals.map((r) =>
          r.id === id ? { ...r, renewalStatus } : r
        ),
      })),
    addYoYRenewal: (item) =>
      update((p) => ({
        ...p,
        yoyRenewals: [{ ...item, id: uid("yoy") }, ...p.yoyRenewals],
      })),

    addCourseLead: (lead) =>
      update((p) => ({
        ...p,
        courseLeads: [{ ...lead, id: uid("sl") }, ...p.courseLeads],
      })),
    updateCourseLead: (id, patch) =>
      update((p) => ({
        ...p,
        courseLeads: p.courseLeads.map((l) => (l.id === id ? { ...l, ...patch } : l)),
      })),
    deleteCourseLead: (id) =>
      update((p) => ({
        ...p,
        courseLeads: p.courseLeads.filter((l) => l.id !== id),
      })),
    moveCourseLeadStage: (id, stage) =>
      update((p) => ({
        ...p,
        courseLeads: p.courseLeads.map((l) => (l.id === id ? { ...l, stage } : l)),
      })),
    recordStudentPayment: (leadId, payment) =>
      update((p) => ({
        ...p,
        courseLeads: p.courseLeads.map((l) => {
          if (l.id !== leadId) return l;
          const existingPayments: StudentPayment[] =
            l.payments && l.payments.length > 0
              ? l.payments
              : l.amountPaid > 0
              ? [
                  {
                    id: uid("sp"),
                    amount: l.amountPaid,
                    date: l.enrolledDate || "2026-12-20",
                    mode: "UPI",
                    note: "Initial recorded payment",
                  },
                ]
              : [];
          const nextPayments = [
            { ...payment, id: uid("sp") },
            ...existingPayments,
          ];
          const nextTotal = nextPayments.reduce((s, x) => s + x.amount, 0);
          return {
            ...l,
            payments: nextPayments,
            amountPaid: nextTotal,
            stage: nextTotal > 0 && l.stage !== "enrolled" ? "enrolled" : l.stage,
            enrolledDate: l.enrolledDate || payment.date,
          };
        }),
      })),
    deleteStudentPayment: (leadId, paymentId) =>
      update((p) => ({
        ...p,
        courseLeads: p.courseLeads.map((l) => {
          if (l.id !== leadId) return l;
          const nextPayments = (l.payments ?? []).filter((x) => x.id !== paymentId);
          return {
            ...l,
            payments: nextPayments,
            amountPaid: nextPayments.reduce((s, x) => s + x.amount, 0),
          };
        }),
      })),
    addCourseLeadStage: (stage) =>
      update((p) => ({
        ...p,
        courseLeadStages: [
          ...p.courseLeadStages,
          { ...stage, id: uid("ls") },
        ],
      })),
    deleteCourseLeadStage: (id) =>
      update((p) => ({
        ...p,
        courseLeadStages: p.courseLeadStages.filter((s) => s.id !== id),
      })),
    addCourseBatch: (batch) =>
      update((p) => ({
        ...p,
        courseBatches: [{ ...batch, id: uid("ob") }, ...p.courseBatches],
      })),
    updateCourseBatch: (id, patch) =>
      update((p) => ({
        ...p,
        courseBatches: p.courseBatches.map((b) => (b.id === id ? { ...b, ...patch } : b)),
      })),

    addClientProject: (proj) =>
      update((p) => ({
        ...p,
        clientProjects: [{ ...proj, id: uid("cp") }, ...p.clientProjects],
      })),
    updateClientProject: (id, patch) =>
      update((p) => ({
        ...p,
        clientProjects: p.clientProjects.map((cp) =>
          cp.id === id ? { ...cp, ...patch } : cp
        ),
      })),
    deleteClientProject: (id) =>
      update((p) => ({
        ...p,
        clientProjects: p.clientProjects.filter((cp) => cp.id !== id),
      })),
    moveClientProjectStage: (id, stage) =>
      update((p) => ({
        ...p,
        clientProjects: p.clientProjects.map((cp) =>
          cp.id === id ? { ...cp, stage } : cp
        ),
      })),

    addCorporateDeal: (deal) =>
      update((p) => ({
        ...p,
        corporateDeals: [{ ...deal, id: uid("corp") }, ...p.corporateDeals],
      })),
    updateCorporateDeal: (id, patch) =>
      update((p) => ({
        ...p,
        corporateDeals: p.corporateDeals.map((d) => (d.id === id ? { ...d, ...patch } : d)),
      })),
    deleteCorporateDeal: (id) =>
      update((p) => ({
        ...p,
        corporateDeals: p.corporateDeals.filter((d) => d.id !== id),
      })),
    moveCorporateDealStage: (id, stage) =>
      update((p) => ({
        ...p,
        corporateDeals: p.corporateDeals.map((d) => (d.id === id ? { ...d, stage } : d)),
      })),

    addFinancialEntry: (entry) =>
      update((p) => ({
        ...p,
        financialEntries: [{ ...entry, id: uid("fe") }, ...p.financialEntries],
      })),
    deleteFinancialEntry: (id) =>
      update((p) => ({
        ...p,
        financialEntries: p.financialEntries.filter((e) => e.id !== id),
      })),

    addCampaign: (c) =>
      update((p) => ({
        ...p,
        campaigns: [{ ...c, id: uid("mc") }, ...p.campaigns],
      })),
    updateCampaign: (id, patch) =>
      update((p) => ({
        ...p,
        campaigns: p.campaigns.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      })),
    deleteCampaign: (id) =>
      update((p) => ({
        ...p,
        campaigns: p.campaigns.filter((c) => c.id !== id),
      })),
    addSocialContent: (item) =>
      update((p) => ({
        ...p,
        socialContent: [{ ...item, id: uid("sc") }, ...p.socialContent],
      })),
    updateSocialContent: (id, patch) =>
      update((p) => ({
        ...p,
        socialContent: p.socialContent.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      })),
    moveSocialContentStage: (id, stage) =>
      update((p) => ({
        ...p,
        socialContent: p.socialContent.map((s) => (s.id === id ? { ...s, stage } : s)),
      })),
    deleteSocialContent: (id) =>
      update((p) => ({
        ...p,
        socialContent: p.socialContent.filter((s) => s.id !== id),
      })),
  };

  return <ThriveContext.Provider value={value}>{children}</ThriveContext.Provider>;
}

export function useThrive() {
  const ctx = useContext(ThriveContext);
  if (!ctx) throw new Error("useThrive must be used inside ThriveProvider");
  return ctx;
}

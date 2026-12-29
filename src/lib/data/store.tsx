"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from "react";
import { INITIAL_STORE_DATA } from "@/lib/data/mock/seed";
import type {
  ThriveStoreData,
  WorkspaceSettings,
  TeamMember,
  SegmentKey,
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
import { getSupabaseConfig, hasSupabaseAuthCookie } from "@/lib/supabase/config";
import type { JsonbTable } from "@/lib/data/supabase-sync";

type SyncApi = typeof import("@/lib/data/supabase-sync");

const SYNC_TABLES: [keyof ThriveStoreData, JsonbTable][] = [
  ["internalProjects", "internal_projects"],
  ["tasks", "tasks"],
  ["calendarEvents", "calendar_events"],
  ["collegeDeals", "college_deals"],
  ["collegeBatches", "college_batches"],
  ["yoyRenewals", "yoy_renewals"],
  ["courseBatches", "course_batches"],
  ["courseLeads", "course_leads"],
  ["clientProjects", "client_projects"],
  ["corporateDeals", "corporate_deals"],
  ["financialEntries", "financial_entries"],
  ["campaigns", "campaigns"],
  ["socialContent", "social_content"],
];

const STORAGE_KEY = "thrive-store-v6";
const LEGACY_STORAGE_KEYS = [
  "thrive-store-v1",
  "thrive-store-v2",
  "thrive-store-v3",
  "thrive-store-v4",
  "thrive-store-v5",
];

export const ALL_SEGMENTS: SegmentKey[] = [
  "work",
  "colleges",
  "courses",
  "projects",
  "corporate",
  "marketing",
];

function normalizeTeam(team: TeamMember[]): TeamMember[] {
  return team
    .filter(
      (m) =>
        m.id !== "u-admin" &&
        m.email.toLowerCase() !== "admin@thriveanalytics.in"
    )
    .map((m) =>
      m.role === "admin"
        ? { ...m, segments: [...ALL_SEGMENTS], canViewFinancials: true }
        : m
    );
}

const GUEST_USER: TeamMember = {
  id: "guest",
  name: "Signed Out",
  email: "",
  role: "member",
  title: "Please sign in",
  avatarInitials: "TH",
  avatarColor: "#75847B",
  segments: [],
  canViewFinancials: false,
  active: false,
};

export type SyncStatus = "local" | "syncing" | "live" | "setup_needed";

interface ThriveContextValue {
  data: ThriveStoreData;
  activeUser: TeamMember;
  canViewFinancials: boolean;
  isAdmin: boolean;
  hydrated: boolean;
  authChecked: boolean;
  syncStatus: SyncStatus;
  authEmail: string | null;
  signOut: () => Promise<void>;
  refreshAuth: (sessionUser?: { id: string; email?: string }) => Promise<void>;
  // User / settings / masters
  setActiveUser: (userId: string) => void;
  updateSettings: (patch: Partial<WorkspaceSettings>) => void;
  resetDemoData: (options?: { includeMasters?: boolean }) => Promise<{ ok: boolean; error?: string }>;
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
  const [authChecked, setAuthChecked] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("local");
  const [authEmail, setAuthEmail] = useState<string | null>(null);
  const liveRef = useRef(false);
  const prevSyncRef = useRef<ThriveStoreData | null>(null);
  const syncApiRef = useRef<SyncApi | null>(null);
  const syncedUserIdRef = useRef<string | null>(null);
  const syncInFlightRef = useRef<string | null>(null);
  const attachPromiseRef = useRef<Promise<void> | null>(null);
  const authUnsubRef = useRef<(() => void) | null>(null);
  const storageTimerRef = useRef<number | null>(null);
  const authEmailRef = useRef<string | null>(null);
  const mountedRef = useRef(true);

  const setAuthEmailState = useCallback((email: string | null) => {
    authEmailRef.current = email;
    setAuthEmail(email);
  }, []);

  const clearLocalWorkspace = useCallback(() => {
    if (storageTimerRef.current !== null) {
      window.clearTimeout(storageTimerRef.current);
      storageTimerRef.current = null;
    }
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    liveRef.current = false;
    syncedUserIdRef.current = null;
    syncInFlightRef.current = null;
    prevSyncRef.current = null;
    setAuthEmailState(null);
    setSyncStatus("local");
    setData(INITIAL_STORE_DATA);
  }, [setAuthEmailState]);

  const syncForUser = useCallback(
    async (syncApi: SyncApi, userId: string, email: string | null) => {
      if (!mountedRef.current) return;
      setAuthEmailState(email);
      setAuthChecked(true);

      // Deduplicate concurrent/repeated INITIAL_SESSION + SIGNED_IN + getUser calls
      if (syncedUserIdRef.current === userId || syncInFlightRef.current === userId) {
        return;
      }
      syncInFlightRef.current = userId;
      setSyncStatus("syncing");

      const result = await syncApi.loadAllFromSupabase();
      if (!mountedRef.current) return;

      // Verify this sync wasn't cancelled by a sign-out while in flight
      if (syncInFlightRef.current !== userId) return;
      syncInFlightRef.current = null;

      if (result.ok && result.patch) {
        liveRef.current = true;
        syncedUserIdRef.current = userId;
        setSyncStatus("live");
        const nextTeam = normalizeTeam(result.patch.team ?? []);
        const merged: ThriveStoreData = {
          ...INITIAL_STORE_DATA,
          ...result.patch,
          team: nextTeam,
          activeUserId: nextTeam.some((m) => m.id === userId)
            ? userId
            : nextTeam[0]?.id ?? "",
        };
        prevSyncRef.current = merged;
        setData(merged);
      } else if (result.needsSetup) {
        syncedUserIdRef.current = userId;
        setSyncStatus("setup_needed");
      } else {
        setSyncStatus("local");
      }
    },
    [setAuthEmailState]
  );

  const attachSupabase = useCallback(
    async (knownUser?: { id: string; email?: string }) => {
      const { isConfigured } = getSupabaseConfig();
      if (!isConfigured) return;

      if (knownUser?.id) {
        setAuthEmailState(knownUser.email ?? null);
        setAuthChecked(true);
      }

      if (attachPromiseRef.current) {
        await attachPromiseRef.current;
        if (knownUser?.id && syncApiRef.current) {
          void syncForUser(syncApiRef.current, knownUser.id, knownUser.email ?? null);
        }
        return;
      }

      const run = (async () => {
        const [{ createClient }, syncApi] = await Promise.all([
          import("@/lib/supabase/client"),
          import("@/lib/data/supabase-sync"),
        ]);
        syncApiRef.current = syncApi;

        const sb = createClient();
        if (!sb || !mountedRef.current) return;

        // Register listener first so we never miss auth transitions
        if (!authUnsubRef.current && mountedRef.current) {
          const { data: listener } = sb.auth.onAuthStateChange(
            (
              event: string,
              session: { user?: { id: string; email?: string } } | null
            ) => {
              if (!mountedRef.current) return;
              if (event === "SIGNED_OUT" || !session?.user) {
                if (syncedUserIdRef.current || liveRef.current || authEmailRef.current) {
                  clearLocalWorkspace();
                } else {
                  liveRef.current = false;
                  syncedUserIdRef.current = null;
                  syncInFlightRef.current = null;
                  prevSyncRef.current = null;
                  setAuthEmailState(null);
                  setSyncStatus("local");
                }
                return;
              }
              if (event === "TOKEN_REFRESHED" || event === "USER_UPDATED") {
                setAuthEmailState(session.user.email ?? null);
                return;
              }
              // INITIAL_SESSION or SIGNED_IN
              void syncForUser(syncApi, session.user.id, session.user.email ?? null);
            }
          );
          authUnsubRef.current = () => listener.subscription.unsubscribe();
        }

        if (knownUser?.id) {
          void syncForUser(syncApi, knownUser.id, knownUser.email ?? null);
          return;
        }

        try {
          // Local cookie read first (0ms)
          const {
            data: { session },
          } = await sb.auth.getSession();
          if (!session?.user) {
            if (mountedRef.current) {
              setAuthEmailState(null);
              setSyncStatus("local");
              setAuthChecked(true);
            }
            return;
          }

          // Fast path: if cached JWT still has >60s validity, skip remote getUser() round-trip
          const nowSec = Math.floor(Date.now() / 1000);
          const tokenValid =
            typeof session.expires_at === "number" && session.expires_at - nowSec > 60;

          if (tokenValid) {
            if (mountedRef.current) {
              setAuthChecked(true);
              await syncForUser(syncApi, session.user.id, session.user.email ?? null);
            }
            return;
          }

          // Validate/refresh JWT against Supabase only when expired or expiring soon
          const {
            data: { user },
            error: userErr,
          } = await sb.auth.getUser();
          if (userErr || !user) {
            try {
              await sb.auth.signOut({ scope: "local" });
            } catch {
              // ignore cleanup errors
            }
            if (mountedRef.current) {
              clearLocalWorkspace();
              setAuthChecked(true);
            }
            return;
          }

          if (mountedRef.current) {
            setAuthChecked(true);
            await syncForUser(syncApi, user.id, user.email ?? null);
          }
        } catch {
          if (mountedRef.current) {
            setSyncStatus("local");
            setAuthChecked(true);
          }
        }
      })().finally(() => {
        attachPromiseRef.current = null;
      });

      attachPromiseRef.current = run;
      await run;
    },
    [clearLocalWorkspace, setAuthEmailState, syncForUser]
  );

  useEffect(() => {
    mountedRef.current = true;
    // Purge legacy cached keys so old dummy data never flashes or persists
    try {
      LEGACY_STORAGE_KEYS.forEach((k) => window.localStorage.removeItem(k));
    } catch {
      // ignore storage errors
    }

    // 1. Load local cache immediately and mark hydrated so UI never blocks on network
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ThriveStoreData;
        if (parsed && parsed.settings && Array.isArray(parsed.team)) {
          queueMicrotask(() => {
            if (!mountedRef.current) return;
            const cleanedTeam = normalizeTeam(parsed.team);
            setData({
              ...INITIAL_STORE_DATA,
              ...parsed,
              team: cleanedTeam,
              activeUserId:
                parsed.activeUserId && parsed.activeUserId !== "u-admin"
                  ? parsed.activeUserId
                  : cleanedTeam[0]?.id ?? "",
              courseLeadStages:
                Array.isArray(parsed.courseLeadStages) && parsed.courseLeadStages.length > 0
                  ? parsed.courseLeadStages
                  : INITIAL_STORE_DATA.courseLeadStages,
            });
          });
        }
      }
    } catch {
      // ignore corrupted storage
    }

    queueMicrotask(() => {
      if (!mountedRef.current) return;
      setHydrated(true);
      // 2. Lazy-load Supabase ONLY when configured AND an auth cookie exists
      //    Signed-out visitors avoid downloading ~140KB of supabase-js and skip all network calls.
      if (getSupabaseConfig().isConfigured && hasSupabaseAuthCookie()) {
        void attachSupabase();
      } else {
        setAuthChecked(true);
      }
    });

    return () => {
      mountedRef.current = false;
      if (storageTimerRef.current !== null) {
        window.clearTimeout(storageTimerRef.current);
        storageTimerRef.current = null;
      }
      authUnsubRef.current?.();
      authUnsubRef.current = null;
    };
  }, [attachSupabase]);

  const signOut = useCallback(async () => {
    // Cancel in-flight sync & pending localStorage writes immediately
    syncInFlightRef.current = null;
    if (storageTimerRef.current !== null) {
      window.clearTimeout(storageTimerRef.current);
      storageTimerRef.current = null;
    }

    if (getSupabaseConfig().isConfigured) {
      const { createClient } = await import("@/lib/supabase/client");
      const sb = createClient();
      if (sb) {
        try {
          const { error } = await sb.auth.signOut();
          if (error) {
            await sb.auth.signOut({ scope: "local" });
          }
        } catch {
          try {
            await sb.auth.signOut({ scope: "local" });
          } catch {
            // ignore offline sign-out error; local state & storage are wiped below
          }
        }
      }
    }
    clearLocalWorkspace();
  }, [clearLocalWorkspace]);

  const refreshAuth = useCallback(
    async (sessionUser?: { id: string; email?: string }) => {
      await attachSupabase(sessionUser);
    },
    [attachSupabase]
  );

  useEffect(() => {
    if (!hydrated) return;

    // Debounce localStorage JSON serialization so rapid edits stay buttery smooth
    if (storageTimerRef.current !== null) {
      window.clearTimeout(storageTimerRef.current);
    }
    storageTimerRef.current = window.setTimeout(() => {
      storageTimerRef.current = null;
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch {
        // ignore quota errors
      }
    }, 250);

    // Batch diff-sync operational tables + custom lead stages to Supabase when signed in & live
    const syncApi = syncApiRef.current;
    if (liveRef.current && syncApi) {
      const prev = prevSyncRef.current;
      if (!prev) {
        prevSyncRef.current = data;
      } else {
        for (const [key, table] of SYNC_TABLES) {
          const nextRows = (data[key] as unknown as { id: string }[]) ?? [];
          const prevRows = (prev[key] as unknown as { id: string }[]) ?? [];
          if (nextRows === prevRows) continue;

          const prevMap = new Map(prevRows.map((r) => [r.id, r]));
          const nextIds = new Set(nextRows.map((r) => r.id));

          const changedRows = nextRows.filter((row) => prevMap.get(row.id) !== row);
          if (changedRows.length > 0) {
            syncApi.sbUpsertRows(table, changedRows);
          }
          const deletedIds = prevRows
            .filter((oldRow) => !nextIds.has(oldRow.id))
            .map((oldRow) => oldRow.id);
          if (deletedIds.length > 0) {
            void syncApi.sbDeleteRows(table, deletedIds);
          }
        }

        if (data.courseLeadStages !== prev.courseLeadStages) {
          const prevMap = new Map(prev.courseLeadStages.map((s) => [s.id, s]));
          const nextIds = new Set(data.courseLeadStages.map((s) => s.id));
          data.courseLeadStages.forEach((st, idx) => {
            if (prevMap.get(st.id) !== st) syncApi.sbUpsertLeadStage(st, idx + 1);
          });
          prev.courseLeadStages.forEach((st) => {
            if (!nextIds.has(st.id)) syncApi.sbDeleteLeadStage(st.id);
          });
        }

        prevSyncRef.current = data;
      }
    }

    return () => {
      if (storageTimerRef.current !== null) {
        window.clearTimeout(storageTimerRef.current);
        storageTimerRef.current = null;
      }
    };
  }, [data, hydrated]);

  const activeUser =
    data.team.find((m) => m.id === data.activeUserId) ??
    data.team[0] ??
    GUEST_USER;
  const isAdmin = activeUser.role === "admin";
  const canViewFinancials = isAdmin || activeUser.canViewFinancials;

  const update = useCallback(
    (updater: (prev: ThriveStoreData) => ThriveStoreData) => {
      setData(updater);
    },
    []
  );

  const value: ThriveContextValue = useMemo(
    () => ({
      data,
      activeUser,
      canViewFinancials,
      isAdmin,
      hydrated,
      authChecked,
      syncStatus,
      authEmail,
      signOut,
      refreshAuth,
      setActiveUser: (userId) => update((p) => ({ ...p, activeUserId: userId })),
      updateSettings: (patch) =>
        update((p) => {
          const next = { ...p.settings, ...patch };
          if (liveRef.current) syncApiRef.current?.sbSyncSettings(next);
          return { ...p, settings: next };
        }),
      resetDemoData: async (options) => {
        const includeMasters = Boolean(options?.includeMasters);
        if (liveRef.current && syncApiRef.current) {
          const res = await syncApiRef.current.sbClearTables(
            data,
            SYNC_TABLES,
            includeMasters
          );
          if (!res.ok) return res;
        }
        const cleared: ThriveStoreData = {
          ...data,
          ...(includeMasters
            ? { coursesMaster: [], departmentsMaster: [], channelsMaster: [] }
            : {}),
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
        prevSyncRef.current = cleared;
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cleared));
        } catch {
          // ignore storage errors
        }
        setData(cleared);
        return { ok: true };
      },
      toggleMemberFinancialAccess: (memberId) =>
        update((p) => ({
          ...p,
          team: p.team.map((m) => {
            if (m.id !== memberId || m.role === "admin") return m;
            const next = { ...m, canViewFinancials: !m.canViewFinancials };
            if (liveRef.current) syncApiRef.current?.sbSyncProfile(next);
            return next;
          }),
        })),
      updateMemberRole: (memberId, role) =>
        update((p) => ({
          ...p,
          team: p.team.map((m) => {
            if (m.id !== memberId) return m;
            const next = {
              ...m,
              role,
              segments: role === "admin" ? [...ALL_SEGMENTS] : m.segments,
              canViewFinancials: role === "admin" ? true : m.canViewFinancials,
            };
            if (liveRef.current) syncApiRef.current?.sbSyncProfile(next);
            return next;
          }),
        })),
      updateTeamMember: (memberId, patch) =>
        update((p) => ({
          ...p,
          team: p.team.map((m) => {
            if (m.id !== memberId) return m;
            const role = patch.role ?? m.role;
            const next = {
              ...m,
              ...patch,
              role,
              segments:
                role === "admin"
                  ? [...ALL_SEGMENTS]
                  : patch.segments ?? m.segments,
              canViewFinancials:
                role === "admin"
                  ? true
                  : patch.canViewFinancials ?? m.canViewFinancials,
            };
            if (liveRef.current) syncApiRef.current?.sbSyncProfile(next);
            return next;
          }),
        })),
      deleteTeamMember: (memberId) =>
        update((p) => {
          if (liveRef.current) syncApiRef.current?.sbDeleteProfile(memberId);
          const nextTeam = p.team.filter((m) => m.id !== memberId);
          return {
            ...p,
            team: nextTeam,
            activeUserId:
              p.activeUserId === memberId ? nextTeam[0]?.id ?? "" : p.activeUserId,
          };
        }),
      addTeamMember: (member) =>
        update((p) => {
          const isAdminRole = member.role === "admin";
          const nextMember: TeamMember = {
            ...member,
            id: uid("u"),
            segments: isAdminRole ? [...ALL_SEGMENTS] : member.segments,
            canViewFinancials: isAdminRole ? true : member.canViewFinancials,
          };
          return {
            ...p,
            team: [...p.team, nextMember],
            activeUserId: p.activeUserId || nextMember.id,
          };
        }),
      addCourseMaster: (course) =>
        update((p) => {
          const row = { ...course, id: uid("crs") };
          if (liveRef.current) syncApiRef.current?.sbUpsertCourse(row);
          return { ...p, coursesMaster: [...p.coursesMaster, row] };
        }),
      updateCourseMaster: (id, patch) =>
        update((p) => ({
          ...p,
          coursesMaster: p.coursesMaster.map((c) => {
            if (c.id !== id) return c;
            const next = { ...c, ...patch };
            if (liveRef.current) syncApiRef.current?.sbUpsertCourse(next);
            return next;
          }),
        })),
      deleteCourseMaster: (id) =>
        update((p) => {
          if (liveRef.current) syncApiRef.current?.sbDeleteCourse(id);
          return { ...p, coursesMaster: p.coursesMaster.filter((c) => c.id !== id) };
        }),
      addDepartmentMaster: (dept) =>
        update((p) => {
          const row = { ...dept, id: uid("d") };
          if (liveRef.current) syncApiRef.current?.sbUpsertDept(row);
          return { ...p, departmentsMaster: [...p.departmentsMaster, row] };
        }),
      deleteDepartmentMaster: (id) =>
        update((p) => {
          if (liveRef.current) syncApiRef.current?.sbDeleteDept(id);
          return { ...p, departmentsMaster: p.departmentsMaster.filter((d) => d.id !== id) };
        }),
      addChannelMaster: (ch) =>
        update((p) => {
          const row = { ...ch, id: uid("ch") };
          if (liveRef.current) syncApiRef.current?.sbUpsertChannel(row);
          return { ...p, channelsMaster: [...p.channelsMaster, row] };
        }),
      deleteChannelMaster: (id) =>
        update((p) => {
          if (liveRef.current) syncApiRef.current?.sbDeleteChannel(id);
          return { ...p, channelsMaster: p.channelsMaster.filter((c) => c.id !== id) };
        }),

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
      update((p) => {
        const row = { ...deal, id: uid("cd"), lastUpdated: new Date().toISOString().slice(0, 10) };
        return { ...p, collegeDeals: [row, ...p.collegeDeals] };
      }),
    updateCollegeDeal: (id, patch) =>
      update((p) => ({
        ...p,
        collegeDeals: p.collegeDeals.map((d) => {
          if (d.id !== id) return d;
          return { ...d, ...patch, lastUpdated: new Date().toISOString().slice(0, 10) };
        }),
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
          d.id === id ? { ...d, stage, lastUpdated: new Date().toISOString().slice(0, 10) } : d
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
    }),
    [data, activeUser, canViewFinancials, isAdmin, hydrated, authChecked, syncStatus, authEmail, signOut, refreshAuth, update]
  );

  return <ThriveContext.Provider value={value}>{children}</ThriveContext.Provider>;
}

export function useThrive() {
  const ctx = useContext(ThriveContext);
  if (!ctx) throw new Error("useThrive must be used inside ThriveProvider");
  return ctx;
}

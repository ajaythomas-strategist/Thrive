import { createClient } from "@/lib/supabase/client";
import type {
  ThriveStoreData,
  TeamMember,
  SegmentKey,
  WorkspaceSettings,
  CourseMaster,
  DepartmentMaster,
  ChannelMaster,
  LeadStageMaster,
} from "@/types/domain";

const ALL_SEGMENTS: SegmentKey[] = [
  "work",
  "colleges",
  "courses",
  "projects",
  "corporate",
  "marketing",
];

export type JsonbTable =
  | "internal_projects"
  | "tasks"
  | "calendar_events"
  | "college_deals"
  | "college_batches"
  | "yoy_renewals"
  | "course_batches"
  | "course_leads"
  | "client_projects"
  | "corporate_deals"
  | "financial_entries"
  | "campaigns"
  | "social_content";

let loadInFlight: Promise<{
  ok: boolean;
  needsSetup?: boolean;
  patch?: Partial<ThriveStoreData>;
}> | null = null;

export async function loadAllFromSupabase(): Promise<{
  ok: boolean;
  needsSetup?: boolean;
  patch?: Partial<ThriveStoreData>;
}> {
  if (loadInFlight) return loadInFlight;
  loadInFlight = _loadAllFromSupabase().finally(() => {
    loadInFlight = null;
  });
  return loadInFlight;
}

async function _loadAllFromSupabase(): Promise<{
  ok: boolean;
  needsSetup?: boolean;
  patch?: Partial<ThriveStoreData>;
}> {
  const sb = createClient();
  if (!sb) return { ok: false };

  const [
    profilesRes,
    settingsRes,
    coursesRes,
    deptsRes,
    channelsRes,
    stagesRes,
    ipRes,
    tasksRes,
    calRes,
    cDealsRes,
    cBatchesRes,
    yoyRes,
    oBatchesRes,
    oLeadsRes,
    clientRes,
    corpRes,
    finRes,
    campRes,
    socRes,
  ] = await Promise.all([
    sb.from("profiles").select("*").order("created_at", { ascending: true }),
    sb.from("workspace_settings").select("*").eq("id", "default").maybeSingle(),
    sb.from("courses_master").select("*").order("created_at", { ascending: true }),
    sb.from("departments_master").select("*").order("created_at", { ascending: true }),
    sb.from("channels_master").select("*").order("created_at", { ascending: true }),
    sb.from("course_lead_stages").select("*").order("sort_order", { ascending: true }),
    sb.from("internal_projects").select("data"),
    sb.from("tasks").select("data"),
    sb.from("calendar_events").select("data"),
    sb.from("college_deals").select("data"),
    sb.from("college_batches").select("data"),
    sb.from("yoy_renewals").select("data"),
    sb.from("course_batches").select("data"),
    sb.from("course_leads").select("data"),
    sb.from("client_projects").select("data"),
    sb.from("corporate_deals").select("data"),
    sb.from("financial_entries").select("data"),
    sb.from("campaigns").select("data"),
    sb.from("social_content").select("data"),
  ]);

  // If primary table returns 42P01 / PGRST205 -> user hasn't run SQL migration yet
  if (profilesRes.error) {
    const code = profilesRes.error.code;
    if (code === "42P01" || code === "PGRST205") {
      return { ok: false, needsSetup: true };
    }
    return { ok: false };
  }

  const unwrap = <T,>(res: { data: { data: T }[] | null; error: unknown }): T[] =>
    res.error || !res.data ? [] : res.data.map((r) => r.data);

  const patch: Partial<ThriveStoreData> = {};

  if (profilesRes.data && profilesRes.data.length > 0) {
    patch.team = (profilesRes.data as Record<string, unknown>[])
      .filter(
        (p) =>
          String(p.id) !== "u-admin" &&
          String(p.email).toLowerCase() !== "admin@thriveanalytics.in"
      )
      .map((p) => {
        const isAdminRole = p.role === "admin";
        return {
          id: String(p.id),
          email: String(p.email),
          name: String(p.name),
          role: isAdminRole ? "admin" : "member",
          title: String(p.title ?? "Team Member"),
          avatarInitials: String(p.avatar_initials ?? "TM"),
          avatarColor: String(p.avatar_color ?? "#268C83"),
          segments: isAdminRole
            ? [...ALL_SEGMENTS]
            : Array.isArray(p.segments)
            ? (p.segments as TeamMember["segments"])
            : [...ALL_SEGMENTS],
          canViewFinancials: isAdminRole ? true : Boolean(p.can_view_financials),
          active: Boolean(p.active),
        };
      });
  }

  if (settingsRes.data) {
    const s = settingsRes.data as Record<string, unknown>;
    patch.settings = {
      workspaceName: String(s.workspace_name),
      companyTagline: String(s.company_tagline),
      currency: s.currency as WorkspaceSettings["currency"],
      financialYearStartMonth: Number(s.financial_year_start_month),
      defaultDailyWorkStartHour: Number(s.default_daily_work_start_hour),
      defaultDailyWorkEndHour: Number(s.default_daily_work_end_hour),
    };
  }

  if (!coursesRes.error && coursesRes.data) {
    patch.coursesMaster = (coursesRes.data as Record<string, unknown>[]).map((c) => ({
      id: String(c.id),
      name: String(c.name),
      code: String(c.code),
      category: c.category as CourseMaster["category"],
      defaultDurationHours: Number(c.default_duration_hours),
      defaultFee: Number(c.default_fee),
      color: String(c.color),
      active: Boolean(c.active),
    }));
  }

  if (!deptsRes.error && deptsRes.data) {
    patch.departmentsMaster = (deptsRes.data as Record<string, unknown>[]).map((d) => ({
      id: String(d.id),
      name: String(d.name),
      shortCode: String(d.short_code),
      active: Boolean(d.active),
    }));
  }

  if (!channelsRes.error && channelsRes.data) {
    patch.channelsMaster = (channelsRes.data as Record<string, unknown>[]).map((ch) => ({
      id: String(ch.id),
      name: String(ch.name),
      color: String(ch.color),
      type: ch.type as ChannelMaster["type"],
      active: Boolean(ch.active),
    }));
  }

  if (stagesRes.data && stagesRes.data.length > 0) {
    patch.courseLeadStages = (stagesRes.data as Record<string, unknown>[]).map((s) => ({
      id: String(s.id),
      key: String(s.key),
      label: String(s.label),
      color: String(s.color),
      isEnrolled: Boolean(s.is_enrolled),
      isNegative: Boolean(s.is_negative),
    }));
  }

  patch.internalProjects = unwrap(ipRes);
  patch.tasks = unwrap(tasksRes);
  patch.calendarEvents = unwrap(calRes);
  patch.collegeDeals = unwrap(cDealsRes);
  patch.collegeBatches = unwrap(cBatchesRes);
  patch.yoyRenewals = unwrap(yoyRes);
  patch.courseBatches = unwrap(oBatchesRes);
  patch.courseLeads = unwrap(oLeadsRes);
  patch.clientProjects = unwrap(clientRes);
  patch.corporateDeals = unwrap(corpRes);
  patch.financialEntries = unwrap(finRes);
  patch.campaigns = unwrap(campRes);
  patch.socialContent = unwrap(socRes);

  return { ok: true, patch };
}

export function sbUpsertRows<T extends { id: string }>(table: JsonbTable, rows: T[]) {
  if (rows.length === 0) return;
  const sb = createClient();
  if (!sb) return;
  const now = new Date().toISOString();
  void sb.from(table).upsert(
    rows.map((row) => ({
      id: row.id,
      data: row,
      updated_at: now,
    }))
  );
}

export function sbUpsertRow<T extends { id: string }>(table: JsonbTable, row: T) {
  sbUpsertRows(table, [row]);
}

export function sbDeleteRows(table: JsonbTable, ids: string[]) {
  if (ids.length === 0) return Promise.resolve();
  const sb = createClient();
  if (!sb) return Promise.resolve();
  return sb.from(table).delete().in("id", ids);
}

export function sbDeleteRow(table: JsonbTable, id: string) {
  void sbDeleteRows(table, [id]);
}

export async function sbClearTables(
  data: ThriveStoreData,
  tables: [keyof ThriveStoreData, JsonbTable][],
  includeMasters: boolean
): Promise<{ ok: boolean; error?: string }> {
  const sb = createClient();
  if (!sb) return { ok: true };

  const jobs: PromiseLike<{ error: { message: string } | null }>[] = [];

  for (const [key, table] of tables) {
    const rows = (data[key] as unknown as { id: string }[]) ?? [];
    if (rows.length > 0) {
      jobs.push(sb.from(table).delete().in("id", rows.map((r) => r.id)));
    }
  }

  if (includeMasters) {
    // Delete ALL rows in master tables so even stale/default rows never reappear on refresh
    if (data.coursesMaster.length > 0) {
      jobs.push(sb.from("courses_master").delete().in("id", data.coursesMaster.map((c) => c.id)));
    } else {
      jobs.push(sb.from("courses_master").delete().neq("id", "__none__"));
    }
    if (data.departmentsMaster.length > 0) {
      jobs.push(sb.from("departments_master").delete().in("id", data.departmentsMaster.map((d) => d.id)));
    } else {
      jobs.push(sb.from("departments_master").delete().neq("id", "__none__"));
    }
    if (data.channelsMaster.length > 0) {
      jobs.push(sb.from("channels_master").delete().in("id", data.channelsMaster.map((ch) => ch.id)));
    } else {
      jobs.push(sb.from("channels_master").delete().neq("id", "__none__"));
    }
  }

  const results = await Promise.all(jobs);
  const firstErr = results.find((r) => r.error)?.error;
  if (firstErr) {
    return { ok: false, error: firstErr.message };
  }
  return { ok: true };
}

export function sbSyncSettings(settings: WorkspaceSettings) {
  const sb = createClient();
  if (!sb) return;
  void sb.from("workspace_settings").upsert({
    id: "default",
    workspace_name: settings.workspaceName,
    company_tagline: settings.companyTagline,
    currency: settings.currency,
    financial_year_start_month: settings.financialYearStartMonth,
    default_daily_work_start_hour: settings.defaultDailyWorkStartHour,
    default_daily_work_end_hour: settings.defaultDailyWorkEndHour,
    updated_at: new Date().toISOString(),
  });
}

export function sbSyncProfile(m: TeamMember) {
  const sb = createClient();
  if (!sb) return;
  const isAdminRole = m.role === "admin";
  void sb
    .from("profiles")
    .update({
      name: m.name,
      role: m.role,
      title: m.title,
      segments: isAdminRole ? [...ALL_SEGMENTS] : m.segments,
      can_view_financials: isAdminRole ? true : m.canViewFinancials,
      active: m.active,
      updated_at: new Date().toISOString(),
    })
    .eq("id", m.id);
}

export function sbDeleteProfile(id: string) {
  const sb = createClient();
  if (!sb) return;
  void sb.from("profiles").delete().eq("id", id);
}

export function sbUpsertCourse(c: CourseMaster) {
  const sb = createClient();
  if (!sb) return;
  void sb.from("courses_master").upsert({
    id: c.id,
    name: c.name,
    code: c.code,
    category: c.category,
    default_duration_hours: c.defaultDurationHours,
    default_fee: c.defaultFee,
    color: c.color,
    active: c.active,
  });
}

export function sbDeleteCourse(id: string) {
  const sb = createClient();
  if (!sb) return;
  void sb.from("courses_master").delete().eq("id", id);
}

export function sbUpsertDept(d: DepartmentMaster) {
  const sb = createClient();
  if (!sb) return;
  void sb.from("departments_master").upsert({
    id: d.id,
    name: d.name,
    short_code: d.shortCode,
    active: d.active,
  });
}

export function sbDeleteDept(id: string) {
  const sb = createClient();
  if (!sb) return;
  void sb.from("departments_master").delete().eq("id", id);
}

export function sbUpsertChannel(ch: ChannelMaster) {
  const sb = createClient();
  if (!sb) return;
  void sb.from("channels_master").upsert({
    id: ch.id,
    name: ch.name,
    color: ch.color,
    type: ch.type,
    active: ch.active,
  });
}

export function sbDeleteChannel(id: string) {
  const sb = createClient();
  if (!sb) return;
  void sb.from("channels_master").delete().eq("id", id);
}

export function sbUpsertLeadStage(st: LeadStageMaster, sortOrder = 99) {
  const sb = createClient();
  if (!sb) return;
  void sb.from("course_lead_stages").upsert({
    id: st.id,
    key: st.key,
    label: st.label,
    color: st.color,
    is_enrolled: Boolean(st.isEnrolled),
    is_negative: Boolean(st.isNegative),
    sort_order: sortOrder,
  });
}

export function sbDeleteLeadStage(id: string) {
  const sb = createClient();
  if (!sb) return;
  void sb.from("course_lead_stages").delete().eq("id", id);
}

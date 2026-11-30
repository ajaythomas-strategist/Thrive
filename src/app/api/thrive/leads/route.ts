import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApiRequest, recordAuditEvent } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { isLeadStale } from "@/lib/crm/duplicates";
import { getMockStore, newUuid } from "@/lib/data/mock-repo";
import { canAccessRecord } from "@/lib/rbac/matrix";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createLeadSchema } from "@/lib/validation/crm";

const updateLeadSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["New", "Assigned", "Contacted", "Qualified", "Converted", "Disqualified"]).optional(),
  ownerId: z.string().uuid().optional(),
  temperature: z.enum(["Hot", "Warm", "Cold"]).optional(),
});

export async function GET(request: Request) {
  const auth = await authorizeApiRequest("leads", "view");
  if ("response" in auth) return auth.response;

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") ?? 25)));
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();
  const statusFilter = (searchParams.get("status") ?? "").trim();

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const filtered = store.leads.filter((l) => {
      const div = l.business_division === "Unassigned" ? undefined : l.business_division;
      if (!canAccessRecord(auth.user, { module: "leads", action: "view", recordOwnerId: l.owner_id, recordDivision: div })) {
        return false;
      }
      if (q && !l.title.toLowerCase().includes(q)) return false;
      if (statusFilter && l.status !== statusFilter) return false;
      return true;
    });
    const from = (page - 1) * pageSize;
    const enriched = filtered.slice(from, from + pageSize).map((l) => ({
      ...l,
      isStale: isLeadStale(l.status, l.last_activity_at ?? l.created_at),
    }));
    return NextResponse.json({
      data: enriched,
      leadSources: store.leadSources,
      assignableUsers: store.users.map((u) => ({ id: u.id, fullName: u.full_name, role: u.role })),
      meta: { page, pageSize, total: filtered.length },
      repository: "mocked",
    });
  }

  const from = (page - 1) * pageSize;
  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("leads")
    .select(
      "id, title, business_division, status, temperature, estimated_deal_value, owner_id, original_lead_source_id, latest_lead_source_id, needs_master_linking, last_activity_at, created_at",
      { count: "exact" }
    )
    .order("created_at", { ascending: false });

  if (q) query = query.ilike("title", `%${q}%`);
  if (statusFilter) query = query.eq("status", statusFilter);

  const [{ data, error, count }, sourcesRes] = await Promise.all([
    query.range(from, from + pageSize - 1),
    supabase.from("lead_sources").select("id, name").eq("is_active", true).order("name"),
  ]);

  if (error) {
    return NextResponse.json({ error: "Failed to load leads." }, { status: 500 });
  }

  const enriched = (data ?? []).map((l: { id: string; title: string; business_division: string; status: string; temperature: string; estimated_deal_value: number | null; owner_id: string | null; needs_master_linking: boolean; last_activity_at: string; created_at: string }) => ({
    ...l,
    isStale: isLeadStale(l.status, l.last_activity_at ?? l.created_at),
  }));

  return NextResponse.json({
    data: enriched,
    leadSources: sourcesRes.data ?? [],
    assignableUsers: [],
    meta: { page, pageSize, total: count ?? 0 },
  });
}

export async function POST(request: Request) {
  const auth = await authorizeApiRequest("leads", "create");
  if ("response" in auth) return auth.response;

  const parsed = createLeadSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed.", details: parsed.error.flatten() }, { status: 400 });
  }

  const needsMasterLinking = !parsed.data.contactId;

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const id = newUuid();
    const now = new Date().toISOString();
    store.leads.unshift({
      id,
      title: parsed.data.title,
      organisation_id: parsed.data.organisationId ?? null,
      contact_id: parsed.data.contactId ?? null,
      intake_email: parsed.data.intakeEmail || null,
      intake_phone: parsed.data.intakePhone || null,
      needs_master_linking: needsMasterLinking,
      original_lead_source_id: parsed.data.originalLeadSourceId,
      latest_lead_source_id: parsed.data.originalLeadSourceId,
      business_division: parsed.data.businessDivision,
      service_interest: parsed.data.serviceInterest,
      status: "New",
      temperature: parsed.data.temperature,
      estimated_deal_value: parsed.data.estimatedDealValue ?? null,
      owner_id: auth.user.id,
      last_activity_at: now,
      created_at: now,
    });
    await recordAuditEvent({
      actorUserId: auth.user.id,
      action: "leads.create",
      module: "leads",
      targetType: "lead",
      targetId: id,
      status: "allowed",
    });
    return NextResponse.json({ id }, { status: 201 });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("leads")
    .insert({
      title: parsed.data.title,
      organisation_id: parsed.data.organisationId ?? null,
      contact_id: parsed.data.contactId ?? null,
      intake_email: parsed.data.intakeEmail || null,
      intake_phone: parsed.data.intakePhone || null,
      needs_master_linking: needsMasterLinking,
      original_lead_source_id: parsed.data.originalLeadSourceId,
      latest_lead_source_id: parsed.data.originalLeadSourceId,
      business_division: parsed.data.businessDivision,
      service_interest: parsed.data.serviceInterest,
      temperature: parsed.data.temperature,
      estimated_deal_value: parsed.data.estimatedDealValue ?? null,
      owner_id: auth.user.id,
      created_by: auth.user.id,
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: "Failed to create lead." }, { status: 500 });
  }

  await recordAuditEvent({
    actorUserId: auth.user.id,
    action: "leads.create",
    module: "leads",
    targetType: "lead",
    targetId: data.id,
    status: "allowed",
  });

  return NextResponse.json({ id: data.id }, { status: 201 });
}

export async function PATCH(request: Request) {
  const parsed = updateLeadSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });

  const action = parsed.data.ownerId ? "assign" : "edit";
  const auth = await authorizeApiRequest("leads", action);
  if ("response" in auth) return auth.response;

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const row = store.leads.find((l) => l.id === parsed.data.id);
    if (!row) return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    const div = row.business_division === "Unassigned" ? undefined : row.business_division;
    if (!canAccessRecord(auth.user, { module: "leads", action, recordOwnerId: row.owner_id, recordDivision: div })) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (parsed.data.status) row.status = parsed.data.status;
    if (parsed.data.ownerId) {
      row.owner_id = parsed.data.ownerId;
      if (row.status === "New") row.status = "Assigned";
    }
    if (parsed.data.temperature) row.temperature = parsed.data.temperature;
    row.last_activity_at = new Date().toISOString();
    return NextResponse.json({ ok: true, id: row.id });
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("leads")
    .update({
      ...(parsed.data.status ? { status: parsed.data.status } : {}),
      ...(parsed.data.ownerId ? { owner_id: parsed.data.ownerId } : {}),
      ...(parsed.data.temperature ? { temperature: parsed.data.temperature } : {}),
      last_activity_at: new Date().toISOString(),
    })
    .eq("id", parsed.data.id);

  if (error) return NextResponse.json({ error: "Failed to update lead." }, { status: 500 });
  return NextResponse.json({ ok: true, id: parsed.data.id });
}

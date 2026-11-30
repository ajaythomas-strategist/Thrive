import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApiRequest, recordAuditEvent } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { checkOrganisationDuplicate, normaliseDomain } from "@/lib/crm/duplicates";
import { getMockStore, newUuid } from "@/lib/data/mock-repo";
import { canAccessRecord } from "@/lib/rbac/matrix";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createOrganisationSchema } from "@/lib/validation/crm";

const updateOrganisationSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(2).max(200).optional(),
  city: z.string().trim().max(100).optional(),
  lifecycleStatus: z.enum(["Active", "Inactive", "Merged"]).optional(),
});

export async function GET(request: Request) {
  const auth = await authorizeApiRequest("crm", "view");
  if ("response" in auth) return auth.response;

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") ?? 25)));
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();
  const orgType = (searchParams.get("orgType") ?? "").trim();

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const filtered = store.organisations.filter((o) => {
      if (
        !canAccessRecord(auth.user, {
          module: "crm",
          action: "view",
          recordOwnerId: o.owner_id,
        })
      ) {
        return false;
      }
      if (q && !o.name.toLowerCase().includes(q) && !(o.city ?? "").toLowerCase().includes(q)) {
        return false;
      }
      if (orgType && o.org_type !== orgType) return false;
      return true;
    });
    const from = (page - 1) * pageSize;
    return NextResponse.json({
      data: filtered.slice(from, from + pageSize),
      meta: { page, pageSize, total: filtered.length },
      repository: "mocked",
    });
  }

  const from = (page - 1) * pageSize;
  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("organisations")
    .select("id, name, org_type, city, website, lifecycle_status, owner_id, created_at", { count: "exact" })
    .order("created_at", { ascending: false });

  if (q) query = query.ilike("name", `%${q}%`);
  if (orgType) query = query.eq("org_type", orgType);

  const { data, error, count } = await query.range(from, from + pageSize - 1);

  if (error) {
    return NextResponse.json({ error: "Failed to load organisations." }, { status: 500 });
  }
  return NextResponse.json({ data: data ?? [], meta: { page, pageSize, total: count ?? 0 } });
}

export async function POST(request: Request) {
  const auth = await authorizeApiRequest("crm", "create");
  if ("response" in auth) return auth.response;

  const parsed = createOrganisationSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed.", details: parsed.error.flatten() }, { status: 400 });
  }

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const dup = checkOrganisationDuplicate(
      { name: parsed.data.name, website: parsed.data.website },
      store.organisations.map((o) => ({ id: o.id, name: o.name, domain: o.normalised_domain }))
    );
    if (dup.status === "exact_block") {
      return NextResponse.json({ error: dup.reason, matchedId: dup.matchedId }, { status: 409 });
    }
    const id = newUuid();
    store.organisations.unshift({
      id,
      name: parsed.data.name,
      org_type: parsed.data.orgType,
      industry: parsed.data.industry ?? null,
      website: parsed.data.website ?? null,
      normalised_domain: normaliseDomain(parsed.data.website) || null,
      official_email: parsed.data.officialEmail || null,
      phone: parsed.data.phone ?? null,
      city: parsed.data.city ?? null,
      state: parsed.data.state ?? null,
      division_scope: parsed.data.divisionScope,
      lifecycle_status: "Active",
      owner_id: auth.user.id,
      created_at: new Date().toISOString(),
    });
    await recordAuditEvent({
      actorUserId: auth.user.id,
      action: "crm.organisation.create",
      module: "crm",
      targetType: "organisation",
      targetId: id,
      status: "allowed",
    });
    return NextResponse.json({ id, warning: dup.status === "possible_warning" ? dup : null }, { status: 201 });
  }

  const supabase = await createServerSupabaseClient();
  const { data: existing } = await supabase
    .from("organisations")
    .select("id, name, normalised_domain")
    .neq("lifecycle_status", "Merged")
    .limit(200);

  const dup = checkOrganisationDuplicate(
    { name: parsed.data.name, website: parsed.data.website },
    (existing ?? []).map((o: { id: string; name: string; normalised_domain: string | null }) => ({
      id: o.id,
      name: o.name,
      domain: o.normalised_domain,
    }))
  );

  if (dup.status === "exact_block") {
    return NextResponse.json({ error: dup.reason, matchedId: dup.matchedId }, { status: 409 });
  }

  const { data, error } = await supabase
    .from("organisations")
    .insert({
      name: parsed.data.name,
      org_type: parsed.data.orgType,
      industry: parsed.data.industry,
      website: parsed.data.website,
      normalised_domain: normaliseDomain(parsed.data.website) || null,
      official_email: parsed.data.officialEmail || null,
      phone: parsed.data.phone,
      city: parsed.data.city,
      state: parsed.data.state,
      division_scope: parsed.data.divisionScope,
      owner_id: auth.user.id,
      created_by: auth.user.id,
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: "Failed to create organisation." }, { status: 500 });
  }

  await recordAuditEvent({
    actorUserId: auth.user.id,
    action: "crm.organisation.create",
    module: "crm",
    targetType: "organisation",
    targetId: data.id,
    status: "allowed",
  });

  return NextResponse.json({ id: data.id, warning: dup.status === "possible_warning" ? dup : null }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await authorizeApiRequest("crm", "edit");
  if ("response" in auth) return auth.response;

  const parsed = updateOrganisationSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed." }, { status: 400 });
  }

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const row = store.organisations.find((o) => o.id === parsed.data.id);
    if (!row) return NextResponse.json({ error: "Organisation not found." }, { status: 404 });
    if (!canAccessRecord(auth.user, { module: "crm", action: "edit", recordOwnerId: row.owner_id })) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (parsed.data.name) row.name = parsed.data.name;
    if (parsed.data.city !== undefined) row.city = parsed.data.city;
    if (parsed.data.lifecycleStatus) row.lifecycle_status = parsed.data.lifecycleStatus;
    return NextResponse.json({ ok: true, id: row.id });
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("organisations")
    .update({
      ...(parsed.data.name ? { name: parsed.data.name } : {}),
      ...(parsed.data.city !== undefined ? { city: parsed.data.city } : {}),
      ...(parsed.data.lifecycleStatus ? { lifecycle_status: parsed.data.lifecycleStatus } : {}),
    })
    .eq("id", parsed.data.id);

  if (error) return NextResponse.json({ error: "Failed to update organisation." }, { status: 500 });
  return NextResponse.json({ ok: true, id: parsed.data.id });
}

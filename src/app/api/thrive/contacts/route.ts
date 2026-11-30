import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApiRequest, recordAuditEvent } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { checkContactDuplicate, normaliseEmail } from "@/lib/crm/duplicates";
import { getMockStore, newUuid } from "@/lib/data/mock-repo";
import { canAccessRecord } from "@/lib/rbac/matrix";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createContactSchema } from "@/lib/validation/crm";

const updateContactSchema = z.object({
  id: z.string().uuid(),
  fullName: z.string().trim().min(2).max(150).optional(),
  designation: z.string().trim().max(120).optional(),
  lifecycleStatus: z.enum(["Active", "Inactive", "Merged"]).optional(),
});

export async function GET(request: Request) {
  const auth = await authorizeApiRequest("crm", "view");
  if ("response" in auth) return auth.response;

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") ?? 25)));
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const orgMap = new Map(store.organisations.map((o) => [o.id, o]));
    const enriched = store.contacts.map((c) => {
      const org = c.organisation_id ? orgMap.get(c.organisation_id) : undefined;
      return {
        ...c,
        organisation_name: org?.name ?? null,
        organisation_type: org?.org_type ?? null,
        city: org?.city ?? null,
        state: org?.state ?? null,
      };
    });
    const filtered = enriched.filter((c) => {
      if (!canAccessRecord(auth.user, { module: "crm", action: "view", recordOwnerId: c.owner_id })) {
        return false;
      }
      if (
        q &&
        !c.full_name.toLowerCase().includes(q) &&
        !(c.official_email ?? "").toLowerCase().includes(q) &&
        !(c.organisation_name ?? "").toLowerCase().includes(q) &&
        !(c.city ?? "").toLowerCase().includes(q)
      ) {
        return false;
      }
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
    .from("contacts")
    .select(
      "id, full_name, designation, official_email, mobile_number, whatsapp_number, lifecycle_status, organisation_id, owner_id, created_at, organisations(id, name, org_type, city, state)",
      { count: "exact" }
    )
    .order("created_at", { ascending: false });

  if (q) {
    const safeQ = q.replace(/[%_,]/g, "");
    query = query.or(`full_name.ilike.%${safeQ}%,official_email.ilike.%${safeQ}%`);
  }
  const { data, error, count } = await query.range(from, from + pageSize - 1);

  if (error) {
    return NextResponse.json({ error: "Failed to load contacts." }, { status: 500 });
  }
  const mapped = (data ?? []).map((row: Record<string, unknown>) => {
    const org = (Array.isArray(row.organisations) ? row.organisations[0] : row.organisations) as
      | { name?: string; org_type?: string; city?: string | null; state?: string | null }
      | null
      | undefined;
    return {
      ...row,
      organisation_name: org?.name ?? null,
      organisation_type: org?.org_type ?? null,
      city: org?.city ?? null,
      state: org?.state ?? null,
    };
  });
  return NextResponse.json({ data: mapped, meta: { page, pageSize, total: count ?? 0 } });
}

export async function POST(request: Request) {
  const auth = await authorizeApiRequest("crm", "create");
  if ("response" in auth) return auth.response;

  const parsed = createContactSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed.", details: parsed.error.flatten() }, { status: 400 });
  }

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const dup = checkContactDuplicate(
      { email: parsed.data.officialEmail, mobile: parsed.data.mobileNumber },
      store.contacts.map((c) => ({ id: c.id, email: c.official_email, phone: c.mobile_number }))
    );
    if (dup.status === "exact_block") {
      return NextResponse.json({ error: dup.reason, matchedId: dup.matchedId }, { status: 409 });
    }
    let resolvedOrgId = parsed.data.organisationId ?? null;
    if (!resolvedOrgId && parsed.data.organisationName) {
      const existingOrg = store.organisations.find(
        (o) => o.name.toLowerCase() === parsed.data.organisationName!.toLowerCase()
      );
      if (existingOrg) {
        resolvedOrgId = existingOrg.id;
      } else {
        resolvedOrgId = newUuid();
        store.organisations.unshift({
          id: resolvedOrgId,
          name: parsed.data.organisationName,
          org_type: parsed.data.orgType ?? "College",
          industry: null,
          website: null,
          official_email: null,
          phone: null,
          city: parsed.data.city ?? null,
          state: parsed.data.state ?? null,
          normalised_domain: null,
          lifecycle_status: "Prospect",
          division_scope: "General",
          owner_id: auth.user.id,
          created_at: new Date().toISOString(),
        });
      }
    }
    const id = newUuid();
    store.contacts.unshift({
      id,
      full_name: parsed.data.fullName,
      organisation_id: resolvedOrgId,
      department_id: parsed.data.departmentId ?? null,
      designation: parsed.data.designation ?? null,
      official_email: parsed.data.officialEmail ? normaliseEmail(parsed.data.officialEmail) : null,
      mobile_number: parsed.data.mobileNumber ?? null,
      whatsapp_number: parsed.data.whatsappNumber ?? parsed.data.mobileNumber ?? null,
      lifecycle_status: "Active",
      owner_id: auth.user.id,
      created_at: new Date().toISOString(),
    });
    await recordAuditEvent({
      actorUserId: auth.user.id,
      action: "crm.contact.create",
      module: "crm",
      targetType: "contact",
      targetId: id,
      status: "allowed",
    });
    return NextResponse.json({ id, warning: dup.status === "possible_warning" ? dup : null }, { status: 201 });
  }

  const supabase = await createServerSupabaseClient();
  const { data: existing } = await supabase
    .from("contacts")
    .select("id, official_email, mobile_number")
    .neq("lifecycle_status", "Merged")
    .limit(200);

  const dup = checkContactDuplicate(
    { email: parsed.data.officialEmail, mobile: parsed.data.mobileNumber },
    (existing ?? []).map((c: { id: string; official_email: string | null; mobile_number: string | null }) => ({
      id: c.id,
      email: c.official_email,
      phone: c.mobile_number,
    }))
  );

  if (dup.status === "exact_block") {
    return NextResponse.json({ error: dup.reason, matchedId: dup.matchedId }, { status: 409 });
  }

  let resolvedOrgId = parsed.data.organisationId ?? null;
  if (!resolvedOrgId && parsed.data.organisationName) {
    const { data: existingOrg } = await supabase
      .from("organisations")
      .select("id")
      .ilike("name", parsed.data.organisationName)
      .limit(1)
      .maybeSingle();

    if (existingOrg?.id) {
      resolvedOrgId = existingOrg.id;
    } else {
      const { data: createdOrg } = await supabase
        .from("organisations")
        .insert({
          name: parsed.data.organisationName,
          org_type: parsed.data.orgType ?? "College",
          city: parsed.data.city || null,
          state: parsed.data.state || null,
          division_scope: "General",
          owner_id: auth.user.id,
          created_by: auth.user.id,
        })
        .select("id")
        .single();
      if (createdOrg?.id) {
        resolvedOrgId = createdOrg.id;
      }
    }
  }

  const { data, error } = await supabase
    .from("contacts")
    .insert({
      full_name: parsed.data.fullName,
      organisation_id: resolvedOrgId,
      department_id: parsed.data.departmentId ?? null,
      designation: parsed.data.designation ?? null,
      official_email: parsed.data.officialEmail ? normaliseEmail(parsed.data.officialEmail) : null,
      mobile_number: parsed.data.mobileNumber ?? null,
      whatsapp_number: parsed.data.whatsappNumber ?? parsed.data.mobileNumber ?? null,
      owner_id: auth.user.id,
      created_by: auth.user.id,
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: "Failed to create contact." }, { status: 500 });
  }

  await recordAuditEvent({
    actorUserId: auth.user.id,
    action: "crm.contact.create",
    module: "crm",
    targetType: "contact",
    targetId: data.id,
    status: "allowed",
  });

  return NextResponse.json({ id: data.id, warning: dup.status === "possible_warning" ? dup : null }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await authorizeApiRequest("crm", "edit");
  if ("response" in auth) return auth.response;

  const parsed = updateContactSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const row = store.contacts.find((c) => c.id === parsed.data.id);
    if (!row) return NextResponse.json({ error: "Contact not found." }, { status: 404 });
    if (!canAccessRecord(auth.user, { module: "crm", action: "edit", recordOwnerId: row.owner_id })) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (parsed.data.fullName) row.full_name = parsed.data.fullName;
    if (parsed.data.designation !== undefined) row.designation = parsed.data.designation;
    if (parsed.data.lifecycleStatus) row.lifecycle_status = parsed.data.lifecycleStatus;
    return NextResponse.json({ ok: true, id: row.id });
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("contacts")
    .update({
      ...(parsed.data.fullName ? { full_name: parsed.data.fullName } : {}),
      ...(parsed.data.designation !== undefined ? { designation: parsed.data.designation } : {}),
      ...(parsed.data.lifecycleStatus ? { lifecycle_status: parsed.data.lifecycleStatus } : {}),
    })
    .eq("id", parsed.data.id);

  if (error) return NextResponse.json({ error: "Failed to update contact." }, { status: 500 });
  return NextResponse.json({ ok: true, id: parsed.data.id });
}

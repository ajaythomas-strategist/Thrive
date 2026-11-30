import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApiRequest } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { getMockStore, newUuid } from "@/lib/data/mock-repo";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const createDeptSchema = z.object({
  organisationId: z.string().uuid(),
  name: z.string().trim().min(2).max(150),
  notes: z.string().trim().max(500).optional(),
});

export async function GET(request: Request) {
  const auth = await authorizeApiRequest("crm", "view");
  if ("response" in auth) return auth.response;

  const { searchParams } = new URL(request.url);
  const orgId = searchParams.get("organisationId");

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const data = orgId
      ? store.departments.filter((d) => d.organisation_id === orgId)
      : store.departments;
    return NextResponse.json({ data, repository: "mocked" });
  }

  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("departments")
    .select("id, organisation_id, name, normalised_name, status, notes, created_at")
    .order("name", { ascending: true });
  if (orgId) query = query.eq("organisation_id", orgId);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: "Failed to load departments." }, { status: 500 });
  return NextResponse.json({ data: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await authorizeApiRequest("crm", "create");
  if ("response" in auth) return auth.response;

  const parsed = createDeptSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed." }, { status: 400 });
  }

  const normalisedName = parsed.data.name.trim().toLowerCase().replace(/\s+/g, " ");

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const id = newUuid();
    store.departments.unshift({
      id,
      organisation_id: parsed.data.organisationId,
      name: parsed.data.name,
      head_name: parsed.data.notes ?? null,
      email: null,
      owner_id: auth.user.id,
      created_at: new Date().toISOString(),
    });
    return NextResponse.json({ id }, { status: 201 });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("departments")
    .insert({
      organisation_id: parsed.data.organisationId,
      name: parsed.data.name,
      normalised_name: normalisedName,
      status: "Active",
      notes: parsed.data.notes ?? null,
      created_by: auth.user.id,
    })
    .select("id")
    .single();

  if (error) return NextResponse.json({ error: "Failed to create department." }, { status: 500 });
  return NextResponse.json({ id: data.id }, { status: 201 });
}

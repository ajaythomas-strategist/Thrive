import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApiRequest } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { getMockStore, newUuid } from "@/lib/data/mock-repo";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const createActivitySchema = z.object({
  activityType: z.enum(["Call", "Meeting", "Email", "Demo", "Note"]),
  subject: z.string().trim().min(3).max(200),
  notes: z.string().trim().max(2000).optional(),
  businessDivision: z.enum(["Marketing", "CRM", "Sales", "Training BD", "Project BD"]),
});

export async function GET() {
  const auth = await authorizeApiRequest("sales_pipeline", "view");
  if ("response" in auth) return auth.response;

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    return NextResponse.json({ data: store.activities, repository: "mocked" });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("activities")
    .select("id, title, business_division, status, planned_at, notes, owner_id, activity_types(name)")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) return NextResponse.json({ error: "Failed to load activities." }, { status: 500 });

  const mapped = (data ?? []).map((row: Record<string, unknown>) => ({
    id: String(row.id),
    activity_type: (row.activity_types as { name?: string } | null)?.name ?? "Note",
    subject: String(row.title ?? ""),
    notes: (row.notes as string | null) ?? null,
    business_division: String(row.business_division ?? "Sales"),
    occurred_at: String(row.planned_at ?? new Date().toISOString()),
    owner_id: String(row.owner_id ?? ""),
  }));

  return NextResponse.json({ data: mapped });
}

export async function POST(request: Request) {
  const auth = await authorizeApiRequest("sales_pipeline", "create");
  if ("response" in auth) return auth.response;

  const parsed = createActivitySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const id = newUuid();
    const now = new Date().toISOString();
    store.activities.unshift({
      id,
      activity_type: parsed.data.activityType,
      subject: parsed.data.subject,
      notes: parsed.data.notes ?? null,
      business_division: parsed.data.businessDivision,
      occurred_at: now,
      owner_id: auth.user.id,
      created_at: now,
    });
    return NextResponse.json({ id }, { status: 201 });
  }

  const supabase = await createServerSupabaseClient();
  const { data: typeRow } = await supabase
    .from("activity_types")
    .select("id")
    .eq("code", parsed.data.activityType.toLowerCase())
    .single();

  if (!typeRow) {
    return NextResponse.json({ error: "Activity type lookup missing in database." }, { status: 500 });
  }

  const { data, error } = await supabase
    .from("activities")
    .insert({
      title: parsed.data.subject,
      activity_type_id: typeRow.id,
      notes: parsed.data.notes ?? null,
      business_division: parsed.data.businessDivision,
      planned_at: new Date().toISOString(),
      status: "Completed",
      owner_id: auth.user.id,
      created_by: auth.user.id,
    })
    .select("id")
    .single();

  if (error) return NextResponse.json({ error: "Failed to log activity." }, { status: 500 });
  return NextResponse.json({ id: data.id }, { status: 201 });
}

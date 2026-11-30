import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApiRequest, recordAuditEvent } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { getMockStore, newUuid } from "@/lib/data/mock-repo";
import { isFollowUpOverdue } from "@/lib/sales/pipeline";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createFollowUpSchema } from "@/lib/validation/sales";

const updateFollowUpSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["Pending", "Completed", "Cancelled"]).optional(),
  completionOutcome: z.string().trim().min(3).max(500).optional(),
  dueAt: z.string().datetime().optional(),
});

export async function GET() {
  const auth = await authorizeApiRequest("sales_pipeline", "view");
  if ("response" in auth) return auth.response;

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const enriched = store.followUps.map((f) => ({
      ...f,
      isOverdue: isFollowUpOverdue(f.status, f.due_at),
    }));
    return NextResponse.json({ data: enriched, repository: "mocked" });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("follow_ups")
    .select("id, title, business_division, due_at, priority, status, assigned_user_id")
    .order("due_at", { ascending: true })
    .limit(50);

  if (error) {
    return NextResponse.json({ error: "Failed to load follow-ups." }, { status: 500 });
  }

  const enriched = (data ?? []).map((f: { id: string; title: string; business_division: string; due_at: string; priority: string; status: "Pending" | "Completed" | "Cancelled"; assigned_user_id: string }) => ({
    ...f,
    isOverdue: isFollowUpOverdue(f.status, f.due_at),
  }));

  return NextResponse.json({ data: enriched });
}

export async function POST(request: Request) {
  const auth = await authorizeApiRequest("sales_pipeline", "create");
  if ("response" in auth) return auth.response;

  const parsed = createFollowUpSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed.", details: parsed.error.flatten() }, { status: 400 });
  }

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const id = newUuid();
    store.followUps.unshift({
      id,
      title: parsed.data.title,
      business_division: parsed.data.businessDivision,
      due_at: parsed.data.dueAt,
      priority: parsed.data.priority,
      status: "Pending",
      completion_outcome: null,
      lead_id: parsed.data.leadId ?? null,
      opportunity_id: parsed.data.opportunityId ?? null,
      contact_id: parsed.data.contactId ?? null,
      assigned_user_id: auth.user.id,
      created_at: new Date().toISOString(),
    });
    return NextResponse.json({ id }, { status: 201 });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("follow_ups")
    .insert({
      title: parsed.data.title,
      business_division: parsed.data.businessDivision,
      due_at: parsed.data.dueAt,
      priority: parsed.data.priority,
      lead_id: parsed.data.leadId ?? null,
      opportunity_id: parsed.data.opportunityId ?? null,
      contact_id: parsed.data.contactId ?? null,
      assigned_user_id: auth.user.id,
      created_by: auth.user.id,
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: "Failed to schedule follow-up." }, { status: 500 });
  }

  await recordAuditEvent({
    actorUserId: auth.user.id,
    action: "follow_up.create",
    module: "activities",
    targetType: "follow_up",
    targetId: data.id,
    status: "allowed",
  });

  return NextResponse.json({ id: data.id }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await authorizeApiRequest("sales_pipeline", "edit");
  if ("response" in auth) return auth.response;

  const parsed = updateFollowUpSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });

  if (parsed.data.status === "Completed" && !parsed.data.completionOutcome) {
    return NextResponse.json({ error: "Completion outcome note is required." }, { status: 400 });
  }

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const row = store.followUps.find((f) => f.id === parsed.data.id);
    if (!row) return NextResponse.json({ error: "Follow-up not found." }, { status: 404 });
    if (parsed.data.status) row.status = parsed.data.status;
    if (parsed.data.completionOutcome) row.completion_outcome = parsed.data.completionOutcome;
    if (parsed.data.dueAt) row.due_at = parsed.data.dueAt;
    return NextResponse.json({ ok: true, id: row.id });
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("follow_ups")
    .update({
      ...(parsed.data.status ? { status: parsed.data.status } : {}),
      ...(parsed.data.completionOutcome ? { completion_outcome: parsed.data.completionOutcome } : {}),
      ...(parsed.data.dueAt ? { due_at: parsed.data.dueAt } : {}),
    })
    .eq("id", parsed.data.id);

  if (error) return NextResponse.json({ error: "Failed to update follow-up." }, { status: 500 });
  return NextResponse.json({ ok: true, id: parsed.data.id });
}

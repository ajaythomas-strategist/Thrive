import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApiRequest, recordAuditEvent } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { getMockStore, newUuid } from "@/lib/data/mock-repo";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const createCampaignSchema = z.object({
  name: z.string().trim().min(3).max(200),
  objective: z.string().trim().min(3).max(300),
  businessDivision: z.enum(["Training BD", "Project BD", "Cross-Division"]),
  plannedBudget: z.number().min(0).default(0),
  startDate: z.string(),
});

const updateCampaignSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["Planned", "Approved", "Active", "Paused", "Completed"]),
});

export async function GET() {
  const auth = await authorizeApiRequest("marketing", "view");
  if ("response" in auth) return auth.response;

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    return NextResponse.json({ data: store.campaigns, repository: "mocked" });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("campaigns")
    .select("id, campaign_code, name, objective, business_division, status, planned_budget, actual_spend, start_date")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({ error: "Failed to load campaigns." }, { status: 500 });
  }
  return NextResponse.json({ data: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await authorizeApiRequest("marketing", "create");
  if ("response" in auth) return auth.response;

  const parsed = createCampaignSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed.", details: parsed.error.flatten() }, { status: 400 });
  }

  // Prompt 08 governance: any budget > ₹0 requires CEO / Super Admin approval
  const requiresApproval = parsed.data.plannedBudget > 0;
  const code = `CMP-${Date.now()}`;

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const id = newUuid();
    store.campaigns.unshift({
      id,
      campaign_code: code,
      name: parsed.data.name,
      objective: parsed.data.objective,
      business_division: parsed.data.businessDivision,
      status: requiresApproval ? "Planned" : "Active",
      planned_budget: parsed.data.plannedBudget,
      actual_spend: 0,
      start_date: parsed.data.startDate,
      owner_id: auth.user.id,
      created_at: new Date().toISOString(),
    });
    return NextResponse.json({ id, requiresApproval }, { status: 201 });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("campaigns")
    .insert({
      campaign_code: code,
      name: parsed.data.name,
      objective: parsed.data.objective,
      business_division: parsed.data.businessDivision,
      status: requiresApproval ? "Planned" : "Active",
      planned_budget: parsed.data.plannedBudget,
      start_date: parsed.data.startDate,
      owner_id: auth.user.id,
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: "Failed to create campaign." }, { status: 500 });
  }

  await recordAuditEvent({
    actorUserId: auth.user.id,
    action: "marketing.campaign.create",
    module: "marketing",
    targetType: "campaign",
    targetId: data.id,
    status: "allowed",
    metadata: { requiresApproval, plannedBudget: parsed.data.plannedBudget },
  });

  return NextResponse.json({ id: data.id, requiresApproval }, { status: 201 });
}

export async function PATCH(request: Request) {
  const parsed = updateCampaignSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });

  const action = parsed.data.status === "Approved" ? "approve" : "edit";
  const auth = await authorizeApiRequest("marketing", action);
  if ("response" in auth) return auth.response;

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const row = store.campaigns.find((c) => c.id === parsed.data.id);
    if (!row) return NextResponse.json({ error: "Campaign not found." }, { status: 404 });
    row.status = parsed.data.status;
    return NextResponse.json({ ok: true, id: row.id, status: row.status });
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("campaigns")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.id);

  if (error) return NextResponse.json({ error: "Failed to update campaign." }, { status: 500 });
  return NextResponse.json({ ok: true, id: parsed.data.id, status: parsed.data.status });
}

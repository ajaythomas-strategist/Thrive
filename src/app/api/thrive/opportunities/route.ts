import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApiRequest, recordAuditEvent } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { getMockStore, newUuid } from "@/lib/data/mock-repo";
import { canAccessDivision, canAccessRecord } from "@/lib/rbac/matrix";
import {
  OPPORTUNITY_STAGES,
  STAGE_DEFAULT_PROBABILITY,
  validateOpportunityStageTransition,
} from "@/lib/sales/pipeline";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createOpportunitySchema } from "@/lib/validation/sales";

const updateOpportunitySchema = z.object({
  id: z.string().uuid(),
  stage: z.enum(OPPORTUNITY_STAGES).optional(),
  finalDealValue: z.number().min(0).nullable().optional(),
  actualCloseDate: z.string().nullable().optional(),
  lostReasonId: z.string().uuid().nullable().optional(),
  requirementsSummary: z.string().max(2000).optional(),
  institutionalGatePassed: z.boolean().optional(),
  technicalFeasibilityStatus: z.enum(["Pending", "Approved", "Rejected"]).optional(),
});

export async function GET(request: Request) {
  const auth = await authorizeApiRequest("sales_pipeline", "view");
  if ("response" in auth) return auth.response;

  const { searchParams } = new URL(request.url);
  const division = searchParams.get("division");

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const filtered = store.opportunities.filter((o) => {
      if (
        !canAccessRecord(auth.user, {
          module: "sales_pipeline",
          action: "view",
          recordOwnerId: o.owner_id,
          recordDivision: o.business_division,
        })
      ) {
        return false;
      }
      if (division && o.business_division !== division) return false;
      return true;
    });
    return NextResponse.json({
      data: filtered,
      lostReasons: store.lostReasons,
      repository: "mocked",
    });
  }

  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("opportunities")
    .select(
      "id, name, business_division, stage, estimated_deal_value, final_deal_value, actual_close_date, probability_pct, owner_id, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(50);

  if (division) query = query.eq("business_division", division);
  const [{ data, error }, reasonsRes] = await Promise.all([
    query,
    supabase.from("opportunity_lost_reasons").select("id, label").eq("is_active", true),
  ]);

  if (error) {
    return NextResponse.json({ error: "Failed to load opportunities." }, { status: 500 });
  }

  return NextResponse.json({ data: data ?? [], lostReasons: reasonsRes.data ?? [] });
}

export async function POST(request: Request) {
  const auth = await authorizeApiRequest("sales_pipeline", "create");
  if ("response" in auth) return auth.response;

  const parsed = createOpportunitySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed.", details: parsed.error.flatten() }, { status: 400 });
  }

  if (!canAccessDivision(auth.user, parsed.data.businessDivision)) {
    return NextResponse.json({ error: "Forbidden: cross-division creation denied." }, { status: 403 });
  }

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const id = newUuid();
    store.opportunities.unshift({
      id,
      name: parsed.data.name,
      organisation_id: parsed.data.organisationId ?? null,
      primary_contact_id: parsed.data.primaryContactId ?? null,
      lead_id: parsed.data.leadId ?? null,
      parent_opportunity_id: parsed.data.parentOpportunityId ?? null,
      business_division: parsed.data.businessDivision,
      stage: parsed.data.stage,
      probability_pct: STAGE_DEFAULT_PROBABILITY[parsed.data.stage],
      estimated_deal_value: parsed.data.estimatedDealValue ?? null,
      final_deal_value: null,
      actual_close_date: null,
      lost_reason_id: null,
      requirements_summary: null,
      institutional_gate_passed: false,
      technical_feasibility_status: "Pending",
      owner_id: auth.user.id,
      created_at: new Date().toISOString(),
    });
    return NextResponse.json({ id }, { status: 201 });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("opportunities")
    .insert({
      name: parsed.data.name,
      organisation_id: parsed.data.organisationId ?? null,
      primary_contact_id: parsed.data.primaryContactId ?? null,
      lead_id: parsed.data.leadId ?? null,
      parent_opportunity_id: parsed.data.parentOpportunityId ?? null,
      business_division: parsed.data.businessDivision,
      estimated_deal_value: parsed.data.estimatedDealValue ?? null,
      stage: parsed.data.stage,
      probability_pct: STAGE_DEFAULT_PROBABILITY[parsed.data.stage],
      owner_id: auth.user.id,
      created_by: auth.user.id,
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: "Failed to create opportunity." }, { status: 500 });
  }

  return NextResponse.json({ id: data.id }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await authorizeApiRequest("sales_pipeline", "edit");
  if ("response" in auth) return auth.response;

  const parsed = updateOpportunitySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed." }, { status: 400 });
  }

  if (parsed.data.stage) {
    const check = validateOpportunityStageTransition({
      targetStage: parsed.data.stage,
      finalDealValue: parsed.data.finalDealValue,
      actualCloseDate: parsed.data.actualCloseDate,
      lostReasonId: parsed.data.lostReasonId,
    });
    if (!check.ok) {
      return NextResponse.json({ error: check.error }, { status: 400 });
    }
  }

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const row = store.opportunities.find((o) => o.id === parsed.data.id);
    if (!row) return NextResponse.json({ error: "Opportunity not found." }, { status: 404 });
    if (
      !canAccessRecord(auth.user, {
        module: "sales_pipeline",
        action: "edit",
        recordOwnerId: row.owner_id,
        recordDivision: row.business_division,
      })
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (parsed.data.stage) {
      row.stage = parsed.data.stage;
      row.probability_pct = STAGE_DEFAULT_PROBABILITY[parsed.data.stage];
    }
    if (parsed.data.finalDealValue !== undefined) row.final_deal_value = parsed.data.finalDealValue;
    if (parsed.data.actualCloseDate !== undefined) row.actual_close_date = parsed.data.actualCloseDate;
    if (parsed.data.lostReasonId !== undefined) row.lost_reason_id = parsed.data.lostReasonId;
    if (parsed.data.requirementsSummary !== undefined) row.requirements_summary = parsed.data.requirementsSummary;
    if (parsed.data.institutionalGatePassed !== undefined) {
      row.institutional_gate_passed = parsed.data.institutionalGatePassed;
    }
    if (parsed.data.technicalFeasibilityStatus) {
      row.technical_feasibility_status = parsed.data.technicalFeasibilityStatus;
    }
    await recordAuditEvent({
      actorUserId: auth.user.id,
      action: "sales_pipeline.opportunity.update",
      module: "sales_pipeline",
      targetType: "opportunity",
      targetId: row.id,
      status: "allowed",
      metadata: { stage: row.stage },
    });
    return NextResponse.json({ ok: true, id: row.id, stage: row.stage });
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("opportunities")
    .update({
      ...(parsed.data.stage
        ? { stage: parsed.data.stage, probability_pct: STAGE_DEFAULT_PROBABILITY[parsed.data.stage] }
        : {}),
      ...(parsed.data.finalDealValue !== undefined ? { final_deal_value: parsed.data.finalDealValue } : {}),
      ...(parsed.data.actualCloseDate !== undefined ? { actual_close_date: parsed.data.actualCloseDate } : {}),
      ...(parsed.data.lostReasonId !== undefined ? { lost_reason_id: parsed.data.lostReasonId } : {}),
    })
    .eq("id", parsed.data.id);

  if (error) return NextResponse.json({ error: "Failed to update opportunity." }, { status: 500 });
  return NextResponse.json({ ok: true, id: parsed.data.id });
}

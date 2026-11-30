import { NextResponse } from "next/server";
import { authorizeApiRequest } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { computeRevenueSummary } from "@/lib/analytics/revenue";
import { getMockStore } from "@/lib/data/mock-repo";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { OpportunityStage } from "@/lib/sales/pipeline";

export async function GET(request: Request) {
  const auth = await authorizeApiRequest("reports", "view");
  if ("response" in auth) return auth.response;

  const { searchParams } = new URL(request.url);
  const fy = searchParams.get("fy") ?? "ALL";
  const division = searchParams.get("division") ?? "ALL";

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const filteredOpps = store.opportunities.filter((o) => {
      if (division !== "ALL" && o.business_division !== division) return false;
      if (fy === "FY2026-27" && o.actual_close_date && !o.actual_close_date.startsWith("2026") && !o.actual_close_date.startsWith("2027")) {
        return false;
      }
      return true;
    });
    const summary = computeRevenueSummary(
      filteredOpps.map((o) => ({
        id: o.id,
        businessDivision: o.business_division,
        stage: o.stage,
        probabilityPct: o.probability_pct,
        estimatedDealValue: o.estimated_deal_value,
        finalDealValue: o.final_deal_value,
        actualCloseDate: o.actual_close_date,
      })),
      []
    );
    return NextResponse.json({
      scope: auth.user.division,
      fy,
      division,
      summary,
      funnel: {
        totalLeads: store.leads.length,
        totalOpportunities: filteredOpps.length,
        activeCampaigns: store.campaigns.filter((c) => c.status === "Active").length,
      },
      repository: "mocked",
    });
  }

  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("opportunities")
    .select("id, business_division, stage, probability_pct, estimated_deal_value, final_deal_value, actual_close_date")
    .limit(500);

  if (division !== "ALL") query = query.eq("business_division", division);
  const { data: opps, error } = await query;

  if (error) {
    return NextResponse.json({ error: "Failed to load analytics." }, { status: 500 });
  }

  const mappedOpps = (opps ?? []).map((o: {
    id: string;
    business_division: "Training BD" | "Project BD";
    stage: OpportunityStage;
    probability_pct: number;
    estimated_deal_value: number | null;
    final_deal_value: number | null;
    actual_close_date: string | null;
  }) => ({
    id: o.id,
    businessDivision: o.business_division,
    stage: o.stage,
    probabilityPct: o.probability_pct,
    estimatedDealValue: o.estimated_deal_value,
    finalDealValue: o.final_deal_value,
    actualCloseDate: o.actual_close_date,
  }));

  const summary = computeRevenueSummary(mappedOpps, []);
  return NextResponse.json({
    scope: auth.user.division,
    fy,
    division,
    summary,
    funnel: { totalLeads: 0, totalOpportunities: mappedOpps.length, activeCampaigns: 0 },
  });
}

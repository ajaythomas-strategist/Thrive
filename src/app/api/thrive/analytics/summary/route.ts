import { NextResponse } from "next/server";
import { parseIndianFyRange } from "@/lib/analytics/fy";
import { authorizeApiRequest } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { computeRevenueSummary } from "@/lib/analytics/revenue";
import { getMockStore } from "@/lib/data/mock-repo";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { OpportunityStage } from "@/lib/sales/pipeline";

function resolveEffectiveDivision(role: string, requestedDivision: string): string {
  if (role === "training_bd") return "Training BD";
  if (role === "project_bd") return "Project BD";
  if (requestedDivision === "Training BD" || requestedDivision === "Project BD") {
    return requestedDivision;
  }
  return "ALL";
}

export async function GET(request: Request) {
  const auth = await authorizeApiRequest("reports", "view");
  if ("response" in auth) return auth.response;

  const { searchParams } = new URL(request.url);
  const fy = searchParams.get("fy") ?? "ALL";
  const requestedDivision = searchParams.get("division") ?? "ALL";

  const fyRange = parseIndianFyRange(fy);
  if (fyRange === "invalid") {
    return NextResponse.json(
      { error: "Invalid Financial Year format. Expected ALL or FY2026-27." },
      { status: 400 }
    );
  }

  const division = resolveEffectiveDivision(auth.user.role, requestedDivision);

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const filteredOpps = store.opportunities.filter((o) => {
      if (division !== "ALL" && o.business_division !== division) return false;
      if (fyRange && o.actual_close_date) {
        if (o.actual_close_date < fyRange.startDate || o.actual_close_date > fyRange.endDate) {
          return false;
        }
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
        totalLeads: store.leads.filter((l) => division === "ALL" || l.business_division === division).length,
        totalContacts: store.contacts.length,
        totalOpportunities: filteredOpps.length,
        activeCampaigns: store.campaigns.filter(
          (c) => c.status === "Active" && (division === "ALL" || c.business_division === division)
        ).length,
      },
      pipelineStages: Object.entries(
        filteredOpps.reduce<Record<string, { count: number; value: number }>>((acc, o) => {
          const cur = acc[o.stage] ?? { count: 0, value: 0 };
          cur.count += 1;
          cur.value += Number(o.final_deal_value ?? o.estimated_deal_value ?? 0);
          acc[o.stage] = cur;
          return acc;
        }, {})
      ).map(([stage, stats]) => ({ stage, ...stats })),
      pendingFollowUps: store.followUps.filter((f) => f.status === "Pending").slice(0, 5),
      recentActivities: store.activities.slice(0, 5),
      repository: "mocked",
    });
  }

  const supabase = await createServerSupabaseClient();

  let oppQuery = supabase
    .from("opportunities")
    .select(
      "id, business_division, stage, probability_pct, estimated_deal_value, final_deal_value, actual_close_date, expected_closing_date"
    )
    .limit(500);
  if (division !== "ALL") oppQuery = oppQuery.eq("business_division", division);

  let leadsQuery = supabase.from("leads").select("id", { count: "exact", head: true });
  if (division !== "ALL") leadsQuery = leadsQuery.eq("business_division", division);
  if (fyRange) {
    leadsQuery = leadsQuery
      .gte("created_at", `${fyRange.startDate}T00:00:00.000Z`)
      .lte("created_at", `${fyRange.endDate}T23:59:59.999Z`);
  }

  let campaignsQuery = supabase
    .from("campaigns")
    .select("id", { count: "exact", head: true })
    .eq("status", "Active");
  if (division !== "ALL") campaignsQuery = campaignsQuery.eq("business_division", division);
  if (fyRange) {
    campaignsQuery = campaignsQuery
      .gte("start_date", fyRange.startDate)
      .lte("start_date", fyRange.endDate);
  }

  const safeFrom = (table: string) => {
    try {
      const q = supabase.from(table);
      return q && typeof q.select === "function" ? q : null;
    } catch {
      return null;
    }
  };

  const contactsRef = safeFrom("contacts");
  const followUpsRef = safeFrom("follow_ups");
  const activitiesRef = safeFrom("activities");

  const contactsQuery = contactsRef
    ? contactsRef.select("id", { count: "exact", head: true })
    : Promise.resolve({ count: 0 });
  const followUpsQuery = followUpsRef
    ? followUpsRef
        .select("id, title, due_at, priority, status")
        .eq("status", "Pending")
        .order("due_at", { ascending: true })
        .limit(5)
    : Promise.resolve({ data: [] });
  const activitiesQuery = activitiesRef
    ? activitiesRef
        .select("id, title, status, business_division, created_at")
        .order("created_at", { ascending: false })
        .limit(5)
    : Promise.resolve({ data: [] });

  const [
    { data: opps, error: oppErr },
    { count: totalLeads, error: leadsErr },
    { count: activeCampaigns },
    { count: totalContacts },
    { data: pendingFollowUps },
    { data: recentActivities },
  ] = await Promise.all([
    oppQuery,
    leadsQuery,
    campaignsQuery,
    contactsQuery,
    followUpsQuery,
    activitiesQuery,
  ]);

  if (oppErr) {
    return NextResponse.json({ error: "Failed to load opportunity analytics." }, { status: 500 });
  }
  if (leadsErr) {
    return NextResponse.json({ error: "Failed to load lead funnel metrics." }, { status: 500 });
  }

  const mappedOpps = (opps ?? [])
    .filter((o: Record<string, unknown>) => {
      if (!fyRange) return true;
      const refDate = (o.actual_close_date ?? o.expected_closing_date) as string | null;
      if (!refDate) return true;
      return refDate >= fyRange.startDate && refDate <= fyRange.endDate;
    })
    .map((o: Record<string, unknown>) => ({
      id: String(o.id),
      businessDivision: o.business_division as "Training BD" | "Project BD",
      stage: o.stage as OpportunityStage,
      probabilityPct: Number(o.probability_pct ?? 0),
      estimatedDealValue:
        o.estimated_deal_value === null || o.estimated_deal_value === undefined
          ? null
          : Number(o.estimated_deal_value),
      finalDealValue:
        o.final_deal_value === null || o.final_deal_value === undefined
          ? null
          : Number(o.final_deal_value),
      actualCloseDate: (o.actual_close_date as string | null) ?? null,
    }));
  const summary = computeRevenueSummary(mappedOpps, []);
  const pipelineStages = Object.entries(
    mappedOpps.reduce<Record<string, { count: number; value: number }>>((acc, o) => {
      const cur = acc[o.stage] ?? { count: 0, value: 0 };
      cur.count += 1;
      cur.value += Number(o.finalDealValue ?? o.estimatedDealValue ?? 0);
      acc[o.stage] = cur;
      return acc;
    }, {})
  ).map(([stage, stats]) => ({ stage, ...stats }));

  return NextResponse.json(
    {
      scope: auth.user.division,
      fy,
      division,
      summary,
      funnel: {
        totalLeads: totalLeads ?? 0,
        totalContacts: totalContacts ?? 0,
        totalOpportunities: mappedOpps.length,
        activeCampaigns: activeCampaigns ?? 0,
      },
      pipelineStages,
      pendingFollowUps: pendingFollowUps ?? [],
      recentActivities: recentActivities ?? [],
    },
    {
      headers: {
        "Cache-Control": "private, max-age=15, stale-while-revalidate=30",
      },
    }
  );
}

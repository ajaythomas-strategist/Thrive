import type { OpportunityStage } from "@/lib/sales/pipeline";

export interface AnalyticsOpportunityRow {
  id: string;
  businessDivision: "Training BD" | "Project BD";
  stage: OpportunityStage;
  probabilityPct: number;
  estimatedDealValue: number | null;
  finalDealValue: number | null;
  actualCloseDate: string | null;
}

export interface AnalyticsProposalVersionRow {
  proposalId: string;
  versionNumber: number;
  status: string;
  commercialValue: number;
}

export interface RevenueSummary {
  currency: "INR";
  estimatedRevenue: number;
  proposedRevenue: number;
  weightedForecast: number;
  confirmedWonRevenue: number;
  collectedCash: null; // Always N/A until verified external accounting source exists
  incompleteValueCount: number;
  wonCount: number;
  lostCount: number;
  winRatePct: number | null;
}

const EXCLUDED_ACTIVE_STAGES = new Set<OpportunityStage>(["Won", "Lost", "On Hold"]);

export function computeRevenueSummary(
  opportunities: AnalyticsOpportunityRow[],
  proposalVersions: AnalyticsProposalVersionRow[]
): RevenueSummary {
  let estimatedRevenue = 0;
  let weightedForecast = 0;
  let confirmedWonRevenue = 0;
  let incompleteValueCount = 0;
  let wonCount = 0;
  let lostCount = 0;

  for (const opp of opportunities) {
    if (opp.stage === "Won") {
      wonCount += 1;
      // Attributed only when finalDealValue & actualCloseDate exist
      if (opp.finalDealValue !== null && opp.actualCloseDate) {
        confirmedWonRevenue += opp.finalDealValue;
      }
      continue;
    }

    if (opp.stage === "Lost") {
      lostCount += 1;
      continue;
    }

    if (EXCLUDED_ACTIVE_STAGES.has(opp.stage)) {
      continue;
    }

    if (opp.estimatedDealValue === null || opp.estimatedDealValue === undefined) {
      incompleteValueCount += 1;
      continue;
    }

    estimatedRevenue += opp.estimatedDealValue;
    weightedForecast += opp.estimatedDealValue * (opp.probabilityPct / 100);
  }

  // Proposed Revenue: latest eligible submitted proposal version per proposal only
  const latestByProposal = new Map<string, AnalyticsProposalVersionRow>();
  for (const pv of proposalVersions) {
    if (!["Sent", "Under Discussion", "Accepted"].includes(pv.status)) continue;
    const prev = latestByProposal.get(pv.proposalId);
    if (!prev || pv.versionNumber > prev.versionNumber) {
      latestByProposal.set(pv.proposalId, pv);
    }
  }

  let proposedRevenue = 0;
  for (const pv of latestByProposal.values()) {
    proposedRevenue += pv.commercialValue;
  }

  const closedTotal = wonCount + lostCount;
  const winRatePct = closedTotal > 0 ? Math.round((wonCount / closedTotal) * 1000) / 10 : null;

  return {
    currency: "INR",
    estimatedRevenue,
    proposedRevenue,
    weightedForecast: Math.round(weightedForecast * 100) / 100,
    confirmedWonRevenue,
    collectedCash: null,
    incompleteValueCount,
    wonCount,
    lostCount,
    winRatePct,
  };
}

export function calculateCostPerLead(actualSpend: number, leadsCount: number): number | null {
  if (actualSpend <= 0 || leadsCount <= 0) return null;
  return Math.round((actualSpend / leadsCount) * 100) / 100;
}

/**
 * Indian Financial Year: 1 April to 31 March.
 */
export function getIndianFinancialYear(date: Date): string {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth(); // 0 = Jan, 3 = Apr
  const startYear = month >= 3 ? year : year - 1;
  return `FY ${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;
}

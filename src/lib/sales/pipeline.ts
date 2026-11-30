export const OPPORTUNITY_STAGES = [
  "Qualification",
  "Requirement Understanding",
  "Solution / Proposal Preparation",
  "Proposal Submitted",
  "Discussion / Negotiation",
  "Verbal Confirmation",
  "Won",
  "Lost",
  "On Hold",
] as const;

export type OpportunityStage = (typeof OPPORTUNITY_STAGES)[number];

export const STAGE_DEFAULT_PROBABILITY: Record<OpportunityStage, number> = {
  Qualification: 10,
  "Requirement Understanding": 25,
  "Solution / Proposal Preparation": 40,
  "Proposal Submitted": 60,
  "Discussion / Negotiation": 75,
  "Verbal Confirmation": 90,
  Won: 100,
  Lost: 0,
  "On Hold": 0,
};

export interface OpportunityClosureInput {
  targetStage: OpportunityStage;
  finalDealValue?: number | null;
  actualCloseDate?: string | null;
  lostReasonId?: string | null;
}

export function validateOpportunityStageTransition(input: OpportunityClosureInput): {
  ok: boolean;
  error?: string;
} {
  if (input.targetStage === "Won") {
    if (input.finalDealValue === null || input.finalDealValue === undefined || input.finalDealValue < 0) {
      return { ok: false, error: "Marking an Opportunity Won requires a valid Final Deal Value." };
    }
    if (!input.actualCloseDate) {
      return { ok: false, error: "Marking an Opportunity Won requires an Actual Close Date." };
    }
  }

  if (input.targetStage === "Lost" && !input.lostReasonId) {
    return { ok: false, error: "Marking an Opportunity Lost requires selecting a Lost Reason." };
  }

  return { ok: true };
}

/**
 * Dynamic Overdue Calculation (Prompt 23):
 * Pending Follow-up with due_at < NOW() is Overdue.
 */
export function isFollowUpOverdue(
  status: "Pending" | "Completed" | "Cancelled",
  dueAt: Date | string,
  now: Date = new Date()
): boolean {
  if (status !== "Pending") return false;
  const due = typeof dueAt === "string" ? new Date(dueAt) : dueAt;
  return due.getTime() < now.getTime();
}

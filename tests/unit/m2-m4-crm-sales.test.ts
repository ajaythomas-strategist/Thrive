import { describe, expect, it } from "vitest";
import {
  checkContactDuplicate,
  checkOrganisationDuplicate,
  isLeadStale,
} from "@/lib/crm/duplicates";
import {
  isFollowUpOverdue,
  validateOpportunityStageTransition,
} from "@/lib/sales/pipeline";

describe("M2–M4 CRM, Pipeline & Follow-up Rules", () => {
  it("blocks exact Contact email duplicates and warns on mobile duplicates", () => {
    const existing = [{ id: "c-1", email: "priya@college.edu", phone: "9876543210" }];
    expect(checkContactDuplicate({ email: "PRIYA@college.edu" }, existing).status).toBe("exact_block");
    expect(checkContactDuplicate({ email: "new@college.edu", mobile: "9876543210" }, existing).status).toBe("possible_warning");
    expect(checkContactDuplicate({ email: "fresh@college.edu", mobile: "9999999999" }, existing).status).toBe("none");
  });

  it("blocks exact Organisation domain duplicates and warns on similar names", () => {
    const existing = [{ id: "o-1", name: "ABC Analytics Pvt Ltd", domain: "abcanalytics.com" }];
    expect(checkOrganisationDuplicate({ name: "ABC", website: "https://www.abcanalytics.com/about" }, existing).status).toBe("exact_block");
    expect(checkOrganisationDuplicate({ name: "ABC Analytics Limited" }, existing).status).toBe("possible_warning");
  });

  it("enforces 7-calendar-day stale Lead rule and exempts terminal statuses", () => {
    const now = new Date("2026-11-28T12:00:00Z");
    const eightDaysAgo = new Date("2026-11-20T11:00:00Z");
    const threeDaysAgo = new Date("2026-11-25T12:00:00Z");

    expect(isLeadStale("Contacted", eightDaysAgo, now)).toBe(true);
    expect(isLeadStale("Contacted", threeDaysAgo, now)).toBe(false);
    expect(isLeadStale("Converted", eightDaysAgo, now)).toBe(false);
    expect(isLeadStale("Disqualified", eightDaysAgo, now)).toBe(false);
  });

  it("requires Final Deal Value & Close Date for Won, and Lost Reason for Lost", () => {
    expect(validateOpportunityStageTransition({ targetStage: "Won" }).ok).toBe(false);
    expect(
      validateOpportunityStageTransition({
        targetStage: "Won",
        finalDealValue: 150000,
        actualCloseDate: "2026-11-28",
      }).ok
    ).toBe(true);
    expect(validateOpportunityStageTransition({ targetStage: "Lost" }).ok).toBe(false);
    expect(validateOpportunityStageTransition({ targetStage: "Lost", lostReasonId: "r-price" }).ok).toBe(true);
  });

  it("dynamically computes Follow-up Overdue status", () => {
    const now = new Date("2026-11-28T12:00:00Z");
    expect(isFollowUpOverdue("Pending", "2026-11-28T11:00:00Z", now)).toBe(true);
    expect(isFollowUpOverdue("Pending", "2026-11-28T13:00:00Z", now)).toBe(false);
    expect(isFollowUpOverdue("Completed", "2026-11-28T11:00:00Z", now)).toBe(false);
  });
});

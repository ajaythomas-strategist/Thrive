import { describe, expect, it } from "vitest";
import {
  canAccessDivision,
  canAccessRecord,
  canApproveProposal,
  hasPermission,
  isUserActive,
} from "@/lib/rbac/matrix";
import type { ThriveUserContext } from "@/lib/rbac/types";

const trainingUser: ThriveUserContext = {
  id: "u-train-1",
  email: "train@kvj.test",
  fullName: "Training Exec",
  role: "training_bd",
  division: "Training BD",
  status: "active",
};

const projectUser: ThriveUserContext = {
  id: "u-proj-1",
  email: "proj@kvj.test",
  fullName: "Project Exec",
  role: "project_bd",
  division: "Project BD",
  status: "active",
};

const deactivatedUser: ThriveUserContext = {
  ...trainingUser,
  id: "u-deact-1",
  status: "deactivated",
};

const superAdmin: ThriveUserContext = {
  id: "u-admin-1",
  email: "admin@kvj.test",
  fullName: "Super Admin",
  role: "super_admin",
  division: "Admin",
  status: "active",
};

const ceoUser: ThriveUserContext = {
  id: "u-ceo-1",
  email: "ceo@kvj.test",
  fullName: "CEO",
  role: "ceo_management",
  division: "Management",
  status: "active",
};

describe("THRIVE RBAC & Security Scenarios", () => {
  it("Scenario 1 & 2: enforces strict Training BD vs. Project BD division isolation", () => {
    expect(canAccessDivision(trainingUser, "Project BD")).toBe(false);
    expect(canAccessDivision(projectUser, "Training BD")).toBe(false);

    expect(
      canAccessRecord(trainingUser, {
        module: "project_bd",
        action: "view",
        recordOwnerId: projectUser.id,
        recordDivision: "Project BD",
      })
    ).toBe(false);

    expect(
      canAccessRecord(projectUser, {
        module: "training_bd",
        action: "view",
        recordOwnerId: trainingUser.id,
        recordDivision: "Training BD",
      })
    ).toBe(false);
  });

  it("Scenario 3: rejects deactivated and globally disabled users immediately", () => {
    expect(isUserActive(deactivatedUser)).toBe(false);
    expect(hasPermission(deactivatedUser, "dashboard", "view")).toBe(false);
    expect(
      isUserActive({ ...trainingUser, isGloballyDisabled: true })
    ).toBe(false);
  });

  it("Scenario 4: blocks unauthorised executive exports", () => {
    expect(hasPermission(trainingUser, "reports", "export")).toBe(false);
    expect(hasPermission(projectUser, "audit_logs", "export")).toBe(false);
    expect(hasPermission(ceoUser, "reports", "export")).toBe(true);
  });

  it("Scenario 5: prevents self-approval of commercial proposals", () => {
    expect(canApproveProposal(ceoUser, ceoUser.id)).toBe(false);
    expect(canApproveProposal(ceoUser, projectUser.id)).toBe(true);
    expect(canApproveProposal(superAdmin, superAdmin.id)).toBe(false);
    expect(canApproveProposal(trainingUser, projectUser.id)).toBe(false);
  });

  it("Scenario 6: enforces Own Only default scope (blocks IDOR across same division)", () => {
    expect(
      canAccessRecord(trainingUser, {
        module: "training_bd",
        action: "view",
        recordOwnerId: "other-training-user",
        recordDivision: "Training BD",
        visibilityMode: "own_only",
      })
    ).toBe(false);

    expect(
      canAccessRecord(trainingUser, {
        module: "training_bd",
        action: "view",
        recordOwnerId: "other-training-user",
        recordDivision: "Training BD",
        visibilityMode: "division_read",
      })
    ).toBe(true);
  });

  it("enforces owner-only private Gmail/Outlook mailbox privacy even against Super Admin & CEO", () => {
    expect(
      canAccessRecord(superAdmin, {
        module: "email_mailbox",
        action: "view",
        recordOwnerId: trainingUser.id,
      })
    ).toBe(false);

    expect(
      canAccessRecord(ceoUser, {
        module: "email_mailbox",
        action: "view",
        recordOwnerId: trainingUser.id,
      })
    ).toBe(false);

    expect(
      canAccessRecord(trainingUser, {
        module: "email_mailbox",
        action: "view",
        recordOwnerId: trainingUser.id,
      })
    ).toBe(true);
  });
});

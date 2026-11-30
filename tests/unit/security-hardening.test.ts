import { describe, expect, it, beforeEach } from "vitest";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { canAccessRecord, canApproveProposal } from "@/lib/rbac/matrix";
import type { ThriveUserContext } from "@/lib/rbac/types";
import {
  checkRateLimit,
  createUnsubscribeToken,
  resetRateLimitsForTest,
  verifyUnsubscribeToken,
} from "@/lib/security/rate-limit";

describe("Security Hardening & Isolation Regression Suite", () => {
  beforeEach(() => {
    resetRateLimitsForTest();
  });

  it("enforces sliding-window rate limits on public form submissions", () => {
    for (let i = 0; i < 10; i += 1) {
      expect(checkRateLimit("127.0.0.1:campus-2026", 10, 60_000).allowed).toBe(true);
    }
    const blocked = checkRateLimit("127.0.0.1:campus-2026", 10, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("verifies HMAC-signed unsubscribe tokens and rejects tampered tokens", () => {
    const secret = "test-unsubscribe-secret-123456";
    const token = createUnsubscribeToken("prospect@college.edu.in", secret);
    expect(verifyUnsubscribeToken("prospect@college.edu.in", token, secret)).toBe(true);
    expect(verifyUnsubscribeToken("other@college.edu.in", token, secret)).toBe(false);
    expect(verifyUnsubscribeToken("prospect@college.edu.in", "tampered-token-value-1234", secret)).toBe(false);
  });

  it("keeps E2E test auth strictly disabled by default", () => {
    expect(isE2ETestAuthEnabled()).toBe(false);
  });

  it("enforces Own Only, Training BD vs Project BD isolation, and anti-self-approval", () => {
    const trainingUser: ThriveUserContext = {
      id: "user-trn-1",
      email: "t1@kvj.test",
      fullName: "Training User",
      role: "training_bd",
      division: "Training BD",
      status: "active",
    };
    const projectUser: ThriveUserContext = {
      id: "user-prj-1",
      email: "p1@kvj.test",
      fullName: "Project User",
      role: "project_bd",
      division: "Project BD",
      status: "active",
    };
    const ceoUser: ThriveUserContext = {
      id: "user-ceo-1",
      email: "ceo@kvj.test",
      fullName: "CEO User",
      role: "ceo_management",
      division: "Management",
      status: "active",
    };

    expect(
      canAccessRecord(trainingUser, {
        module: "sales_pipeline",
        action: "view",
        recordOwnerId: "user-trn-1",
        recordDivision: "Training BD",
      })
    ).toBe(true);

    expect(
      canAccessRecord(trainingUser, {
        module: "sales_pipeline",
        action: "view",
        recordOwnerId: "user-prj-1",
        recordDivision: "Project BD",
      })
    ).toBe(false);

    expect(
      canAccessRecord(projectUser, {
        module: "sales_pipeline",
        action: "edit",
        recordOwnerId: "other-prj-user",
        recordDivision: "Project BD",
      })
    ).toBe(false);

    expect(canApproveProposal(ceoUser, "user-trn-1")).toBe(true);
    expect(canApproveProposal(ceoUser, "user-ceo-1")).toBe(false);
  });
});

import crypto from "crypto";
import { describe, expect, it } from "vitest";
import { encryptOAuthToken, decryptOAuthToken } from "@/lib/security/crypto";
import { renderMergeFields, sanitizeEmailHtml } from "@/lib/security/html-sanitizer";
import { buildWhatsAppClickToChatUrl } from "@/lib/comms/whatsapp";
import {
  canSendPersonalEmail,
  isRecipientEligibleForPromotionalEmail,
} from "@/lib/comms/email-limits";
import { validateImageUpload } from "@/lib/creative/upload-policy";
import { verifyTelegramInitData } from "@/lib/telegram/init-data";
import {
  calculateCostPerLead,
  computeRevenueSummary,
  getIndianFinancialYear,
} from "@/lib/analytics/revenue";

describe("M5–M8 Security, Comms & Financial Integrity", () => {
  it("encrypts and decrypts OAuth tokens via AES-256-GCM", () => {
    const key = "dedicated-oauth-encryption-key-32bytes";
    const token = "ya29.a0AfH6SMBx-secret-refresh-token";
    const encrypted = encryptOAuthToken(token, key);
    expect(encrypted).not.toContain(token);
    expect(decryptOAuthToken(encrypted, key)).toBe(token);
  });

  it("strips unsafe HTML tags/handlers and HTML-escapes merge fields", () => {
    const { sanitizedHtml, warnings } = sanitizeEmailHtml(
      '<p>Hello</p><script>alert(1)</script><img src="x" onerror="steal()" />'
    );
    expect(sanitizedHtml).not.toContain("<script>");
    expect(sanitizedHtml).not.toContain("onerror");
    expect(warnings.length).toBeGreaterThanOrEqual(2);

    const merged = renderMergeFields('Hi {{contact.name | "there"}}!', {
      "contact.name": '<img src=x onerror=alert(1)>',
    });
    expect(merged).not.toContain("<img");
    expect(merged).toContain("&lt;img");
  });

  it("enforces 50/day OAuth cap, 2/7d promo cap, and suppression rules", () => {
    expect(canSendPersonalEmail(49)).toBe(true);
    expect(canSendPersonalEmail(50)).toBe(false);

    expect(
      isRecipientEligibleForPromotionalEmail({
        email: "a@b.com",
        consentStatus: "Consented",
        isSuppressed: true,
        promotionalCountLast7Days: 0,
      }).eligible
    ).toBe(false);

    expect(
      isRecipientEligibleForPromotionalEmail({
        email: "a@b.com",
        consentStatus: "Unknown",
        isSuppressed: false,
        promotionalCountLast7Days: 0,
      }).eligible
    ).toBe(false);

    expect(
      isRecipientEligibleForPromotionalEmail({
        email: "a@b.com",
        consentStatus: "Consented",
        isSuppressed: false,
        promotionalCountLast7Days: 2,
      }).eligible
    ).toBe(false);

    expect(
      isRecipientEligibleForPromotionalEmail({
        email: "a@b.com",
        consentStatus: "Consented",
        isSuppressed: false,
        promotionalCountLast7Days: 1,
      }).eligible
    ).toBe(true);
  });

  it("enforces separate 2 MB email and 5 MB poster upload caps", () => {
    expect(validateImageUpload({ mimeType: "image/png", sizeBytes: 2.5 * 1024 * 1024, purpose: "email" }).ok).toBe(false);
    expect(validateImageUpload({ mimeType: "image/png", sizeBytes: 4 * 1024 * 1024, purpose: "poster" }).ok).toBe(true);
    expect(validateImageUpload({ mimeType: "application/javascript", sizeBytes: 100, purpose: "poster" }).ok).toBe(false);
  });

  it("builds valid E.164 WhatsApp click-to-chat links", () => {
    const res = buildWhatsAppClickToChatUrl("9876543210", "Hello from KVJ");
    expect(res?.normalisedNumber).toBe("919876543210");
    expect(res?.url).toBe("https://wa.me/919876543210?text=Hello%20from%20KVJ");
  });

  it("verifies Telegram Mini App initData HMAC and rejects stale payloads", () => {
    const botToken = "123456:ABC-DEF-test-token";
    const now = 1700000000;
    const params = new URLSearchParams({
      auth_date: String(now - 60),
      user: JSON.stringify({ id: 987654321 }),
    });
    const dataCheck = Array.from(params.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`)
      .join("\n");
    const secret = crypto.createHmac("sha256", "WebAppData").update(botToken).digest();
    const hash = crypto.createHmac("sha256", secret).update(dataCheck).digest("hex");
    params.set("hash", hash);

    expect(verifyTelegramInitData(params.toString(), botToken, now).valid).toBe(true);
    expect(verifyTelegramInitData(params.toString(), botToken, now + 3600).valid).toBe(false);
  });

  it("preserves all 5 financial integrity rules and Indian FY", () => {
    const summary = computeRevenueSummary(
      [
        { id: "1", businessDivision: "Training BD", stage: "Proposal Submitted", probabilityPct: 60, estimatedDealValue: 100000, finalDealValue: null, actualCloseDate: null },
        { id: "2", businessDivision: "Project BD", stage: "Lost", probabilityPct: 0, estimatedDealValue: 500000, finalDealValue: null, actualCloseDate: null },
        { id: "3", businessDivision: "Project BD", stage: "On Hold", probabilityPct: 0, estimatedDealValue: 300000, finalDealValue: null, actualCloseDate: null },
        { id: "4", businessDivision: "Training BD", stage: "Qualification", probabilityPct: 10, estimatedDealValue: null, finalDealValue: null, actualCloseDate: null },
        { id: "5", businessDivision: "Project BD", stage: "Won", probabilityPct: 100, estimatedDealValue: 200000, finalDealValue: 220000, actualCloseDate: "2026-11-28" },
        { id: "6", businessDivision: "Training BD", stage: "Won", probabilityPct: 100, estimatedDealValue: 50000, finalDealValue: 50000, actualCloseDate: null },
      ],
      [
        { proposalId: "p1", versionNumber: 1, status: "Sent", commercialValue: 90000 },
        { proposalId: "p1", versionNumber: 2, status: "Sent", commercialValue: 110000 },
      ]
    );

    expect(summary.estimatedRevenue).toBe(100000);
    expect(summary.weightedForecast).toBe(60000);
    expect(summary.proposedRevenue).toBe(110000); // v2 only, not 90k+110k
    expect(summary.confirmedWonRevenue).toBe(220000); // Deal 6 excluded due to missing actualCloseDate
    expect(summary.collectedCash).toBeNull(); // Never inferred from Won
    expect(summary.incompleteValueCount).toBe(1);
    expect(summary.winRatePct).toBe(66.7);

    expect(calculateCostPerLead(0, 10)).toBeNull();
    expect(getIndianFinancialYear(new Date("2026-03-31T00:00:00Z"))).toBe("FY 2025-26");
    expect(getIndianFinancialYear(new Date("2026-04-01T00:00:00Z"))).toBe("FY 2026-27");
  });
});

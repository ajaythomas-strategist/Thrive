export const PERSONAL_OAUTH_DAILY_CAP = 50;
export const PROMOTIONAL_MAX_PER_7_DAYS = 2;

export function canSendPersonalEmail(dailySentCount: number): boolean {
  return dailySentCount < PERSONAL_OAUTH_DAILY_CAP;
}

export interface CampaignRecipientEligibilityInput {
  email: string;
  consentStatus: "Consented" | "Unknown" | "Withdrawn";
  isSuppressed: boolean;
  promotionalCountLast7Days: number;
}

export function isRecipientEligibleForPromotionalEmail(
  input: CampaignRecipientEligibilityInput
): { eligible: boolean; reason?: string } {
  if (input.isSuppressed) {
    return { eligible: false, reason: "suppressed" };
  }
  if (input.consentStatus !== "Consented") {
    return { eligible: false, reason: "missing_marketing_consent" };
  }
  if (input.promotionalCountLast7Days >= PROMOTIONAL_MAX_PER_7_DAYS) {
    return { eligible: false, reason: "frequency_cap_reached" };
  }
  return { eligible: true };
}

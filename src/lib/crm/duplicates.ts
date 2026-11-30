export function normaliseEmail(email: string | null | undefined): string {
  return (email ?? "").trim().toLowerCase();
}

export function normalisePhone(phone: string | null | undefined): string {
  return (phone ?? "").replace(/[^\d+]/g, "").trim();
}

export function normaliseDomain(website: string | null | undefined): string {
  if (!website) return "";
  try {
    const url = website.startsWith("http") ? new URL(website) : new URL(`https://${website}`);
    return url.hostname.replace(/^www\./i, "").toLowerCase();
  } catch {
    return website.trim().toLowerCase().replace(/^www\./i, "");
  }
}

export function normaliseOrgName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b(pvt|private|ltd|limited|inc|llc|llp|college|of)\b/g, "")
    .replace(/[^a-z0-9]/g, "")
    .trim();
}

export interface DuplicateCheckCandidate {
  id: string;
  email?: string | null;
  phone?: string | null;
  name?: string | null;
  domain?: string | null;
}

export type DuplicateMatchResult =
  | { status: "none" }
  | { status: "exact_block"; matchedId: string; reason: string }
  | { status: "possible_warning"; matchedId: string; reason: string };

export function checkContactDuplicate(
  incoming: { email?: string; mobile?: string; fullName?: string },
  existing: DuplicateCheckCandidate[]
): DuplicateMatchResult {
  const email = normaliseEmail(incoming.email);
  const mobile = normalisePhone(incoming.mobile);

  if (email) {
    const exact = existing.find((c) => normaliseEmail(c.email) === email);
    if (exact) {
      return { status: "exact_block", matchedId: exact.id, reason: "Exact email match found." };
    }
  }

  if (mobile) {
    const phoneMatch = existing.find((c) => normalisePhone(c.phone) === mobile);
    if (phoneMatch) {
      return { status: "possible_warning", matchedId: phoneMatch.id, reason: "Matching mobile number found." };
    }
  }

  return { status: "none" };
}

export function checkOrganisationDuplicate(
  incoming: { name: string; website?: string; officialEmail?: string },
  existing: DuplicateCheckCandidate[]
): DuplicateMatchResult {
  const domain = normaliseDomain(incoming.website);
  if (domain) {
    const exact = existing.find((o) => normaliseDomain(o.domain) === domain);
    if (exact) {
      return { status: "exact_block", matchedId: exact.id, reason: "Exact website domain match found." };
    }
  }

  const normName = normaliseOrgName(incoming.name);
  if (normName) {
    const fuzzy = existing.find((o) => o.name && normaliseOrgName(o.name) === normName);
    if (fuzzy) {
      return { status: "possible_warning", matchedId: fuzzy.id, reason: "Similar organisation name found." };
    }
  }

  return { status: "none" };
}

const EXEMPT_STALE_LEAD_STATUSES = new Set([
  "Converted",
  "Not Interested",
  "Disqualified",
  "On Hold",
  "Archived",
]);

/**
 * Preserves Prompt 07 & 23 approved 7-calendar-day stale Lead rule.
 */
export function isLeadStale(
  status: string,
  lastActivityAt: Date | string,
  now: Date = new Date()
): boolean {
  if (EXEMPT_STALE_LEAD_STATUSES.has(status)) return false;
  const last = typeof lastActivityAt === "string" ? new Date(lastActivityAt) : lastActivityAt;
  const diffDays = (now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays >= 7;
}

import crypto from "crypto";

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

const globalForRateLimit = globalThis as unknown as {
  __thriveRateLimits?: Map<string, RateLimitBucket>;
};

const buckets = (globalForRateLimit.__thriveRateLimits ??= new Map());

/**
 * In-memory sliding-window rate limiter for public endpoints.
 * Limits abusive bursts per IP + route key.
 */
export function checkRateLimit(
  key: string,
  maxRequests: number = 10,
  windowMs: number = 60_000
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now();
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1, retryAfterSeconds: 0 };
  }

  if (existing.count >= maxRequests) {
    const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - existing.count),
    retryAfterSeconds: 0,
  };
}

export function resetRateLimitsForTest(): void {
  buckets.clear();
}

function getUnsubscribeSecret(): string {
  return (
    process.env.OAUTH_TOKEN_ENCRYPTION_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.THRIVE_E2E_TEST_SECRET ||
    ""
  );
}

/**
 * Generates an HMAC-SHA256 unsubscribe token bound to a specific email address.
 */
export function createUnsubscribeToken(email: string, secretOverride?: string): string {
  const secret = secretOverride ?? getUnsubscribeSecret();
  if (!secret) {
    throw new Error("Unsubscribe token secret is not configured.");
  }
  const normalized = email.trim().toLowerCase();
  return crypto.createHmac("sha256", secret).update(`unsub:${normalized}`).digest("hex");
}

/**
 * Verifies an unsubscribe token using constant-time comparison.
 */
export function verifyUnsubscribeToken(
  email: string,
  token: string,
  secretOverride?: string
): boolean {
  const secret = secretOverride ?? getUnsubscribeSecret();
  if (!secret || !email || !token || token.length < 16) return false;
  const expected = createUnsubscribeToken(email, secret);
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(token.trim(), "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

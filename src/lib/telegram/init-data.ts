import crypto from "crypto";

export const DEFAULT_INIT_DATA_MAX_AGE_SECONDS = 600; // 10 minutes

export interface TelegramInitDataResult {
  valid: boolean;
  telegramUserId?: number;
  authDate?: number;
  reason?: string;
}

/**
 * Verifies official Telegram Mini App `initData` HMAC-SHA256 signature
 * using server-only TELEGRAM_BOT_TOKEN and checks `auth_date` freshness.
 */
export function verifyTelegramInitData(
  rawInitData: string,
  botToken: string,
  nowUnixSeconds: number = Math.floor(Date.now() / 1000),
  maxAgeSeconds: number = DEFAULT_INIT_DATA_MAX_AGE_SECONDS
): TelegramInitDataResult {
  if (!rawInitData || !botToken) {
    return { valid: false, reason: "missing_init_data_or_token" };
  }

  const params = new URLSearchParams(rawInitData);
  const hash = params.get("hash");
  const authDateStr = params.get("auth_date");
  if (!hash || !authDateStr) {
    return { valid: false, reason: "missing_hash_or_auth_date" };
  }

  const authDate = Number(authDateStr);
  if (!Number.isFinite(authDate) || nowUnixSeconds - authDate > maxAgeSeconds || authDate > nowUnixSeconds + 60) {
    return { valid: false, reason: "stale_or_future_auth_date" };
  }

  params.delete("hash");
  const dataCheckString = Array.from(params.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join("\n");

  const secretKey = crypto.createHmac("sha256", "WebAppData").update(botToken).digest();
  const computedHash = crypto.createHmac("sha256", secretKey).update(dataCheckString).digest("hex");

  const hashBuf = Buffer.from(hash, "hex");
  const computedBuf = Buffer.from(computedHash, "hex");
  if (hashBuf.length !== computedBuf.length || !crypto.timingSafeEqual(hashBuf, computedBuf)) {
    return { valid: false, reason: "invalid_hmac_signature" };
  }

  let telegramUserId: number | undefined;
  const userJson = params.get("user");
  if (userJson) {
    try {
      const parsed = JSON.parse(userJson) as { id?: number };
      telegramUserId = parsed.id;
    } catch {
      return { valid: false, reason: "malformed_user_payload" };
    }
  }

  if (!telegramUserId) {
    return { valid: false, reason: "missing_telegram_user_id" };
  }

  return { valid: true, telegramUserId, authDate };
}

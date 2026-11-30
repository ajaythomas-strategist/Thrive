import crypto from "crypto";
import { DEFAULT_INIT_DATA_MAX_AGE_SECONDS } from "@/lib/telegram/init-data";

const seenInitDataHashes = new Map<string, number>();

export function isTelegramInitDataReplay(
  rawInitData: string,
  nowMs: number = Date.now()
): boolean {
  const ttlMs = DEFAULT_INIT_DATA_MAX_AGE_SECONDS * 1000;
  for (const [key, exp] of seenInitDataHashes.entries()) {
    if (exp <= nowMs) seenInitDataHashes.delete(key);
  }
  const digest = crypto.createHash("sha256").update(rawInitData).digest("hex");
  const existing = seenInitDataHashes.get(digest);
  if (existing && existing > nowMs) {
    return true;
  }
  seenInitDataHashes.set(digest, nowMs + ttlMs);
  return false;
}

export function resetTelegramReplayCacheForTest(): void {
  seenInitDataHashes.clear();
}

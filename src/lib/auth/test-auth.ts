import type { ThriveUserContext } from "@/lib/rbac/types";

export const E2E_COOKIE_NAME = "thrive_e2e_session";

/**
 * Controlled E2E Test Auth is STRICTLY disabled unless both
 * THRIVE_E2E_TEST_MODE=1 and a non-empty THRIVE_E2E_TEST_SECRET (>= 16 chars)
 * are set in the server environment. Never active in normal production.
 */
export function isE2ETestAuthEnabled(): boolean {
  return (
    typeof window === "undefined" &&
    process.env.THRIVE_E2E_TEST_MODE === "1" &&
    Boolean(process.env.THRIVE_E2E_TEST_SECRET && process.env.THRIVE_E2E_TEST_SECRET.length >= 16)
  );
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(str: string): string {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (str.length % 4)) % 4);
  const bin = atob(padded);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

async function signPayload(payloadB64: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await globalThis.crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await globalThis.crypto.subtle.sign("HMAC", key, enc.encode(payloadB64));
  return toBase64Url(new Uint8Array(sig));
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function createE2ESessionToken(user: ThriveUserContext): Promise<string> {
  if (!isE2ETestAuthEnabled()) {
    throw new Error("E2E test auth is not enabled.");
  }
  const secret = process.env.THRIVE_E2E_TEST_SECRET!;
  const payloadB64 = toBase64Url(new TextEncoder().encode(JSON.stringify(user)));
  const sig = await signPayload(payloadB64, secret);
  return `${payloadB64}.${sig}`;
}

export async function verifyE2ESessionToken(
  token: string | undefined | null
): Promise<ThriveUserContext | null> {
  if (!isE2ETestAuthEnabled() || !token) {
    return null;
  }
  const secret = process.env.THRIVE_E2E_TEST_SECRET!;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expectedSig = await signPayload(payloadB64, secret);
  if (!constantTimeEqual(sig, expectedSig)) {
    return null;
  }
  try {
    const parsed = JSON.parse(fromBase64Url(payloadB64)) as ThriveUserContext;
    if (!parsed?.id || !parsed?.role || parsed.status !== "active") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

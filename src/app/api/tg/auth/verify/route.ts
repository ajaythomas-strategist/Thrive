import crypto from "crypto";
import { NextResponse } from "next/server";
import { getServerSecretKey, isSupabaseConfigured } from "@/lib/env";
import type { ThriveRole } from "@/lib/rbac/types";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/server";
import { verifyTelegramInitData } from "@/lib/telegram/init-data";
import { isTelegramInitDataReplay } from "@/lib/telegram/replay-cache";

const TG_SESSION_COOKIE = "thrive_tg_session";

export async function POST(request: Request) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN ?? "";
  if (!botToken) {
    return NextResponse.json({ error: "Telegram bot is not configured." }, { status: 503 });
  }

  if (!isSupabaseConfigured() || !getServerSecretKey()) {
    return NextResponse.json(
      { error: "Database service not configured for Telegram Mini App." },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => null)) as { initData?: string } | null;
  if (!body?.initData) {
    return NextResponse.json({ error: "Missing initData." }, { status: 400 });
  }

  const verification = verifyTelegramInitData(body.initData, botToken);
  if (!verification.valid || !verification.telegramUserId) {
    return NextResponse.json({ error: "Invalid or expired Telegram initData." }, { status: 401 });
  }

  if (isTelegramInitDataReplay(body.initData)) {
    return NextResponse.json({ error: "Replayed Telegram initData rejected." }, { status: 401 });
  }

  const admin = createServiceRoleSupabaseClient();
  const { data: conn } = await admin
    .from("telegram_user_connections")
    .select("user_id, status")
    .eq("telegram_user_id", verification.telegramUserId)
    .eq("status", "connected")
    .maybeSingle();

  if (!conn) {
    return NextResponse.json(
      { error: "Telegram account is not linked to a THRIVE user." },
      { status: 403 }
    );
  }

  const { data: thriveUser } = await admin
    .from("users")
    .select("id, email, full_name, status, division")
    .eq("id", conn.user_id)
    .eq("status", "active")
    .maybeSingle();

  const { data: membership } = await admin
    .schema("shared")
    .from("app_memberships")
    .select("is_enabled")
    .eq("user_id", conn.user_id)
    .eq("app_code", "thrive")
    .maybeSingle();

  if (!thriveUser || membership?.is_enabled === false) {
    return NextResponse.json({ error: "THRIVE user is inactive or unauthorized." }, { status: 403 });
  }

  const { data: roleRows } = await admin
    .from("user_roles")
    .select("roles(code)")
    .eq("user_id", thriveUser.id)
    .limit(1);

  const firstRole = Array.isArray(roleRows) && roleRows[0]
    ? (roleRows[0] as { roles?: { code?: string } | Array<{ code?: string }> }).roles
    : null;
  const roleCode = (Array.isArray(firstRole) ? firstRole[0]?.code : firstRole?.code) as
    | ThriveRole
    | undefined;

  if (!roleCode) {
    return NextResponse.json({ error: "No THRIVE role assigned." }, { status: 403 });
  }

  const payload = Buffer.from(
    JSON.stringify({
      uid: thriveUser.id,
      tgId: verification.telegramUserId,
      role: roleCode,
      division: thriveUser.division,
      exp: Date.now() + 3600_000,
    })
  ).toString("base64url");

  const sig = crypto
    .createHmac("sha256", getServerSecretKey())
    .update(payload)
    .digest("base64url");

  const response = NextResponse.json({
    ok: true,
    telegramUserId: verification.telegramUserId,
    user: {
      id: thriveUser.id,
      fullName: thriveUser.full_name,
      role: roleCode,
      division: thriveUser.division,
    },
  });

  response.cookies.set(TG_SESSION_COOKIE, `${payload}.${sig}`, {
    httpOnly: true,
    sameSite: "lax",
    path: "/tg",
    maxAge: 3600,
  });

  return response;
}

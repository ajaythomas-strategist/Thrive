import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSecretKey, isSupabaseConfigured } from "@/lib/env";
import { hasPermission } from "@/lib/rbac/matrix";
import type { ThriveRole, ThriveUserContext } from "@/lib/rbac/types";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/server";

const telegramUpdateSchema = z.object({
  update_id: z.number().int(),
  message: z
    .object({
      text: z.string().optional(),
      chat: z.object({ id: z.number().int() }),
      from: z.object({ id: z.number().int() }).optional(),
    })
    .optional(),
});

async function sendTelegramReply(chatId: number, text: string): Promise<void> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN ?? "";
  if (!botToken) return;

  await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
    }),
  }).catch(() => undefined);
}

export async function POST(request: Request) {
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET ?? "";
  if (!expectedSecret) {
    return NextResponse.json({ error: "Telegram webhook not configured." }, { status: 503 });
  }

  const provided = request.headers.get("x-telegram-bot-api-secret-token") ?? "";
  const expectedBuf = Buffer.from(expectedSecret);
  const providedBuf = Buffer.from(provided);

  if (
    expectedBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, providedBuf)
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = telegramUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid Telegram webhook payload." }, { status: 400 });
  }

  const chatId = parsed.data.message?.chat.id;
  const rawText = parsed.data.message?.text?.trim() ?? "";
  const command = rawText.split(/\s+/)[0]?.toLowerCase() ?? "";
  const telegramUserId = parsed.data.message?.from?.id ?? null;

  if (!chatId || !telegramUserId || !["/leads", "/followups", "/summary"].includes(command)) {
    return NextResponse.json({ ok: true, updateId: parsed.data.update_id });
  }

  if (!isSupabaseConfigured() || !getServerSecretKey()) {
    return NextResponse.json(
      { error: "Database service not configured for Telegram bot." },
      { status: 503 }
    );
  }

  const admin = createServiceRoleSupabaseClient();

  const { error: idemErr } = await admin.from("telegram_processed_updates").insert({
    update_id: parsed.data.update_id,
    telegram_user_id: telegramUserId,
  });

  if (idemErr) {
    if (idemErr.code === "23505") {
      return NextResponse.json({ ok: true, updateId: parsed.data.update_id, deduplicated: true });
    }
    return NextResponse.json({ error: "Failed to record update idempotency." }, { status: 500 });
  }

  const { data: conn } = await admin
    .from("telegram_user_connections")
    .select("user_id, status")
    .eq("telegram_user_id", telegramUserId)
    .eq("status", "connected")
    .maybeSingle();

  if (!conn) {
    await sendTelegramReply(chatId, "Your Telegram account is not linked to an active THRIVE user.");
    return NextResponse.json({ ok: true, updateId: parsed.data.update_id, linked: false });
  }

  const { data: thriveUser } = await admin
    .from("users")
    .select("id, email, full_name, status, division, team_id")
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
    await sendTelegramReply(chatId, "Your THRIVE account is inactive or unauthorized.");
    return NextResponse.json({ ok: true, updateId: parsed.data.update_id, authorized: false });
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
    await sendTelegramReply(chatId, "No THRIVE role assigned to your account.");
    return NextResponse.json({ ok: true, updateId: parsed.data.update_id, authorized: false });
  }

  const userCtx: ThriveUserContext = {
    id: thriveUser.id,
    email: thriveUser.email,
    fullName: thriveUser.full_name,
    role: roleCode,
    status: "active",
    division: thriveUser.division,
    teamId: thriveUser.team_id,
  };

  let replyText = "";

  if (command === "/leads") {
    if (!hasPermission(userCtx, "leads", "view")) {
      replyText = "You do not have permission to view leads.";
    } else {
      let query = admin.from("leads").select("title, status, business_division").limit(5);
      if (roleCode === "training_bd") query = query.eq("business_division", "Training BD");
      else if (roleCode === "project_bd") query = query.eq("business_division", "Project BD");
      else if (roleCode !== "super_admin" && roleCode !== "ceo_management") {
        query = query.eq("owner_id", userCtx.id);
      }
      const { data: leads } = await query;
      replyText =
        leads && leads.length > 0
          ? `Recent Leads (${leads.length}):\n` +
            leads.map((l: { title: string; status: string }) => `- ${l.title} (${l.status})`).join("\n")
          : "No leads found in your authorized scope.";
    }
  } else if (command === "/followups") {
    if (!hasPermission(userCtx, "crm", "view")) {
      replyText = "You do not have permission to view follow-ups.";
    } else {
      const { data: followups } = await admin
        .from("follow_ups")
        .select("title, due_at, status")
        .eq("owner_id", userCtx.id)
        .eq("status", "Pending")
        .order("due_at", { ascending: true })
        .limit(5);
      replyText =
        followups && followups.length > 0
          ? `Pending Follow-ups (${followups.length}):\n` +
            followups
              .map((f: { title: string; due_at: string }) => `- ${f.title} (Due: ${f.due_at.slice(0, 10)})`)
              .join("\n")
          : "No pending follow-ups.";
    }
  } else if (command === "/summary") {
    if (!hasPermission(userCtx, "sales_pipeline", "view")) {
      replyText = "You do not have permission to view pipeline summary.";
    } else {
      let query = admin
        .from("opportunities")
        .select("stage, estimated_deal_value, final_deal_value, business_division")
        .limit(100);
      if (roleCode === "training_bd") query = query.eq("business_division", "Training BD");
      else if (roleCode === "project_bd") query = query.eq("business_division", "Project BD");
      else if (roleCode !== "super_admin" && roleCode !== "ceo_management") {
        query = query.eq("owner_id", userCtx.id);
      }
      const { data: opps } = await query;
      const count = opps?.length ?? 0;
      const wonCount = (opps ?? []).filter((o: { stage: string }) => o.stage === "Won").length;
      replyText = `THRIVE Pipeline Summary (${userCtx.division}): ${count} opportunities, ${wonCount} Won.`;
    }
  }

  await sendTelegramReply(chatId, replyText);
  return NextResponse.json({ ok: true, updateId: parsed.data.update_id, command });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApiRequest, recordAuditEvent } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { PERSONAL_OAUTH_DAILY_CAP } from "@/lib/comms/email-limits";
import { getMockStore } from "@/lib/data/mock-repo";
import { createServerSupabaseClient, createServiceRoleSupabaseClient } from "@/lib/supabase/server";

const updateIntegrationsSchema = z.object({
  telegramNotificationsEnabled: z.boolean().optional(),
  whatsappDefaultPrefix: z.string().trim().min(2).max(6).optional(),
  addSuppressionEmail: z.string().trim().email().optional(),
  suppressionReason: z
    .enum(["unsubscribed", "hard_bounce", "complaint", "invalid"])
    .optional(),
  disconnectProvider: z.enum(["gmail", "outlook"]).optional(),
});

type ProviderState = "connected" | "expired" | "disconnected" | "configuration_missing";

function computeProviderState(
  provider: "gmail" | "outlook",
  row: { status?: string; token_expires_at?: string | null } | undefined
): ProviderState {
  const isConfigured =
    provider === "gmail"
      ? Boolean(
          process.env.GOOGLE_OAUTH_CLIENT_ID &&
            process.env.GOOGLE_OAUTH_CLIENT_SECRET &&
            process.env.OAUTH_TOKEN_ENCRYPTION_KEY
        )
      : Boolean(
          process.env.MICROSOFT_OAUTH_CLIENT_ID &&
            process.env.MICROSOFT_OAUTH_CLIENT_SECRET &&
            process.env.OAUTH_TOKEN_ENCRYPTION_KEY
        );

  if (!isConfigured) return "configuration_missing";
  if (!row || row.status === "Disconnected") return "disconnected";
  if (row.status === "Needs Reconnection") return "expired";
  if (row.token_expires_at && new Date(row.token_expires_at).getTime() <= Date.now()) {
    return "expired";
  }
  return row.status === "Connected" ? "connected" : "disconnected";
}

export async function GET() {
  const auth = await authorizeApiRequest("dashboard", "view");
  if ("response" in auth) return auth.response;

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    return NextResponse.json({
      integrations: store.integrations,
      suppressionList: store.suppressionList,
      repository: "mocked",
    });
  }

  const supabase = await createServerSupabaseClient();
  const { data: accounts, error: accErr } = await supabase
    .from("email_accounts")
    .select("id, provider, email_address, status, token_expires_at, daily_sent_count, daily_sent_date, last_synced_at")
    .eq("owner_user_id", auth.user.id);

  if (accErr) {
    return NextResponse.json({ error: "Failed to load mailbox integrations." }, { status: 500 });
  }

  const gmailRow = (accounts ?? []).find((a: { provider: string }) => a.provider === "gmail");
  const outlookRow = (accounts ?? []).find((a: { provider: string }) => a.provider === "outlook");

  const gmailStatus = computeProviderState("gmail", gmailRow);
  const outlookStatus = computeProviderState("outlook", outlookRow);

  const { data: tgRow } = await supabase
    .from("telegram_user_connections")
    .select("status, telegram_username, linked_at")
    .eq("user_id", auth.user.id)
    .maybeSingle();

  const { data: suppressions } = await supabase
    .from("email_suppression_list")
    .select("email, reason, suppressed_at")
    .order("suppressed_at", { ascending: false })
    .limit(50);

  return NextResponse.json({
    integrations: {
      gmailConnected: gmailStatus === "connected",
      gmailStatus,
      gmailEmail: gmailRow?.email_address ?? null,
      outlookConnected: outlookStatus === "connected",
      outlookStatus,
      outlookEmail: outlookRow?.email_address ?? null,
      telegramBotConnected: Boolean(process.env.TELEGRAM_BOT_TOKEN) && tgRow?.status === "connected",
      telegramNotificationsEnabled: tgRow?.status === "connected",
      whatsappDefaultPrefix: "+91",
      dailyEmailCap: PERSONAL_OAUTH_DAILY_CAP,
    },
    suppressionList: (suppressions ?? []).map((s: Record<string, unknown>) => ({
      email: String(s.email),
      reason: String(s.reason),
      created_at: String(s.suppressed_at ?? ""),
    })),
  });
}

export async function PATCH(request: Request) {
  const auth = await authorizeApiRequest("dashboard", "view");
  if ("response" in auth) return auth.response;

  const parsed = updateIntegrationsSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    if (parsed.data.telegramNotificationsEnabled !== undefined) {
      store.integrations.telegramNotificationsEnabled = parsed.data.telegramNotificationsEnabled;
    }
    if (parsed.data.whatsappDefaultPrefix) {
      store.integrations.whatsappDefaultPrefix = parsed.data.whatsappDefaultPrefix;
    }
    if (parsed.data.addSuppressionEmail) {
      const email = parsed.data.addSuppressionEmail.toLowerCase();
      if (!store.suppressionList.some((s) => s.email === email)) {
        store.suppressionList.unshift({
          email,
          reason: parsed.data.suppressionReason ?? "unsubscribed",
          created_at: new Date().toISOString(),
        });
      }
    }
    if (parsed.data.disconnectProvider === "gmail") store.integrations.gmailConnected = false;
    if (parsed.data.disconnectProvider === "outlook") store.integrations.outlookConnected = false;
    return NextResponse.json({ ok: true, integrations: store.integrations });
  }

  const supabase = await createServerSupabaseClient();

  if (parsed.data.disconnectProvider) {
    const { error: discErr } = await supabase
      .from("email_accounts")
      .update({ status: "Disconnected" })
      .eq("owner_user_id", auth.user.id)
      .eq("provider", parsed.data.disconnectProvider);

    if (discErr) {
      return NextResponse.json({ error: "Failed to disconnect mailbox." }, { status: 500 });
    }
  }

  if (parsed.data.addSuppressionEmail) {
    const admin = createServiceRoleSupabaseClient();
    const { error: supErr } = await admin.from("email_suppression_list").upsert(
      {
        email: parsed.data.addSuppressionEmail.toLowerCase(),
        reason: parsed.data.suppressionReason ?? "unsubscribed",
      },
      { onConflict: "email" }
    );
    if (supErr) {
      return NextResponse.json({ error: "Failed to update suppression list." }, { status: 500 });
    }
  }

  if (parsed.data.telegramNotificationsEnabled !== undefined) {
    const nextTgStatus = parsed.data.telegramNotificationsEnabled ? "connected" : "disconnected";
    await supabase
      .from("telegram_user_connections")
      .update({ status: nextTgStatus })
      .eq("user_id", auth.user.id);
  }

  await recordAuditEvent({
    actorUserId: auth.user.id,
    action: "integrations.update",
    module: "dashboard",
    status: "allowed",
    metadata: {
      disconnectProvider: parsed.data.disconnectProvider ?? null,
      addedSuppression: Boolean(parsed.data.addSuppressionEmail),
    },
  });

  return NextResponse.json({ ok: true });
}

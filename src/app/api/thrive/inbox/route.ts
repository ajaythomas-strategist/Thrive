import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApiRequest, recordAuditEvent } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { PERSONAL_OAUTH_DAILY_CAP } from "@/lib/comms/email-limits";
import {
  refreshOAuthAccessToken,
  sendGmailMessage,
  sendOutlookMessage,
} from "@/lib/comms/oauth-mail";
import { injectTrackingPixelHtml } from "@/lib/comms/tracking";
import { getMockStore, newUuid } from "@/lib/data/mock-repo";
import { getPublicEnv } from "@/lib/env";
import { decryptOAuthToken, encryptOAuthToken } from "@/lib/security/crypto";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const sendEmailSchema = z.object({
  toEmail: z.string().trim().email(),
  subject: z.string().trim().min(2).max(200),
  bodyText: z.string().trim().min(2).max(5000),
  contactId: z.string().uuid().optional(),
  idempotencyKey: z.string().trim().min(8).max(120).optional(),
});

export async function GET() {
  const auth = await authorizeApiRequest("email_mailbox", "view");
  if ("response" in auth) return auth.response;

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const ownMessages = store.inboxMessages.filter((m) => m.owner_id === auth.user.id);
    return NextResponse.json({
      data: ownMessages,
      suppressionList: store.suppressionList,
      repository: "mocked",
    });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("email_messages")
    .select("id, folder, from_email, to_emails, subject, snippet, sent_at")
    .eq("owner_user_id", auth.user.id)
    .order("sent_at", { ascending: false })
    .limit(50);

  if (error) return NextResponse.json({ error: "Failed to load mailbox." }, { status: 500 });

  const msgIds = (data ?? []).map((m: Record<string, unknown>) => String(m.id));
  const trackingMap = new Map<
    string,
    { opened_at: string | null; open_count: number; click_count: number; last_opened_at: string | null }
  >();

  if (msgIds.length > 0) {
    const { data: trackRows } = await supabase
      .from("email_tracking")
      .select("source_id, opened_at, open_count, click_count, last_opened_at")
      .eq("source_type", "inbox")
      .in("source_id", msgIds);

    for (const row of trackRows ?? []) {
      trackingMap.set(String(row.source_id), {
        opened_at: (row.opened_at as string | null) ?? null,
        open_count: Number(row.open_count ?? 0),
        click_count: Number(row.click_count ?? 0),
        last_opened_at: (row.last_opened_at as string | null) ?? null,
      });
    }
  }

  const mapped = (data ?? []).map((m: Record<string, unknown>) => ({
    id: String(m.id),
    direction: m.folder === "sent" ? "outbound" : "inbound",
    from_email: String(m.from_email ?? ""),
    to_email: Array.isArray(m.to_emails) ? String(m.to_emails[0] ?? "") : "",
    subject: String(m.subject ?? "(No subject)"),
    body_text: String(m.snippet ?? ""),
    created_at: String(m.sent_at ?? new Date().toISOString()),
    tracking: trackingMap.get(String(m.id)) ?? null,
  }));

  return NextResponse.json({ data: mapped, suppressionList: [] });
}

export async function POST(request: Request) {
  const auth = await authorizeApiRequest("email_mailbox", "create");
  if ("response" in auth) return auth.response;

  const parsed = sendEmailSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });

  const normalizedTo = parsed.data.toEmail.toLowerCase();

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    if (store.suppressionList.some((s) => s.email === normalizedTo)) {
      return NextResponse.json(
        { error: "Recipient is on the email suppression list and cannot be contacted." },
        { status: 409 }
      );
    }
    const id = newUuid();
    store.inboxMessages.unshift({
      id,
      direction: "outbound",
      from_email: auth.user.email,
      to_email: normalizedTo,
      subject: parsed.data.subject,
      body_text: parsed.data.bodyText,
      contact_id: parsed.data.contactId ?? null,
      owner_id: auth.user.id,
      created_at: new Date().toISOString(),
    });
    return NextResponse.json({ id, deliveryState: "sent" }, { status: 201 });
  }

  const encryptionKey = process.env.OAUTH_TOKEN_ENCRYPTION_KEY ?? "";
  if (!encryptionKey || encryptionKey.length < 16) {
    return NextResponse.json(
      { error: "OAuth encryption key not configured (503)." },
      { status: 503 }
    );
  }

  const supabase = await createServerSupabaseClient();
  const { data: suppressed } = await supabase
    .from("email_suppression_list")
    .select("id")
    .eq("email", normalizedTo)
    .limit(1);

  if (suppressed && suppressed.length > 0) {
    return NextResponse.json(
      { error: "Recipient is on the email suppression list and cannot be contacted." },
      { status: 409 }
    );
  }

  const { data: account } = await supabase
    .from("email_accounts")
    .select(
      "id, provider, email_address, encrypted_access_token, encrypted_refresh_token, token_expires_at, daily_sent_count, daily_sent_date"
    )
    .eq("owner_user_id", auth.user.id)
    .eq("status", "Connected")
    .order("is_default_sender", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!account) {
    return NextResponse.json(
      { error: "No connected Gmail/Outlook OAuth account found (OD-06)." },
      { status: 400 }
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const currentDailyCount = account.daily_sent_date === today ? Number(account.daily_sent_count ?? 0) : 0;
  if (currentDailyCount >= PERSONAL_OAUTH_DAILY_CAP) {
    return NextResponse.json(
      { error: `Daily personal OAuth send limit (${PERSONAL_OAUTH_DAILY_CAP}/day) reached.` },
      { status: 429 }
    );
  }

  if (parsed.data.idempotencyKey) {
    const idemId = `idem-${parsed.data.idempotencyKey}`;
    const { data: existingMsg } = await supabase
      .from("email_messages")
      .select("id, provider_message_id")
      .eq("account_id", account.id)
      .eq("provider_message_id", idemId)
      .maybeSingle();

    if (existingMsg) {
      return NextResponse.json(
        {
          id: existingMsg.id,
          deliveryState: "sent",
          providerMessageId: existingMsg.provider_message_id,
          deduplicated: true,
        },
        { status: 200 }
      );
    }
  }

  let accessToken: string;
  let refreshToken: string;
  try {
    accessToken = decryptOAuthToken(account.encrypted_access_token, encryptionKey);
    refreshToken = decryptOAuthToken(account.encrypted_refresh_token, encryptionKey);
  } catch {
    return NextResponse.json(
      { error: "Failed to decrypt stored OAuth mailbox credentials." },
      { status: 500 }
    );
  }

  const isExpired =
    account.token_expires_at &&
    new Date(account.token_expires_at).getTime() <= Date.now() + 60_000;

  if (isExpired) {
    const provider = account.provider as "gmail" | "outlook";
    const refreshed = await refreshOAuthAccessToken(provider, refreshToken);
    if (!refreshed.ok || !refreshed.accessToken) {
      if (refreshed.statusCode === 503) {
        return NextResponse.json({ error: refreshed.error }, { status: 503 });
      }
      await supabase
        .from("email_accounts")
        .update({ status: "Needs Reconnection" })
        .eq("id", account.id)
        .eq("owner_user_id", auth.user.id);
      return NextResponse.json(
        { error: "OAuth token expired and refresh failed. Please reconnect mailbox." },
        { status: 502 }
      );
    }
    accessToken = refreshed.accessToken;
    const newEncAccess = encryptOAuthToken(accessToken, encryptionKey);
    await supabase
      .from("email_accounts")
      .update({
        encrypted_access_token: newEncAccess,
        token_expires_at: refreshed.expiresIn
          ? new Date(Date.now() + refreshed.expiresIn * 1000).toISOString()
          : null,
      })
      .eq("id", account.id)
      .eq("owner_user_id", auth.user.id);
  }

  const trackingId = randomUUID();
  const appUrl = getPublicEnv().NEXT_PUBLIC_APP_URL;
  const trackedHtml = injectTrackingPixelHtml(parsed.data.bodyText, appUrl, trackingId, true);

  const sendResult =
    account.provider === "gmail"
      ? await sendGmailMessage(accessToken, {
          fromEmail: account.email_address,
          toEmail: normalizedTo,
          subject: parsed.data.subject,
          bodyText: parsed.data.bodyText,
          bodyHtml: trackedHtml,
        })
      : await sendOutlookMessage(accessToken, {
          fromEmail: account.email_address,
          toEmail: normalizedTo,
          subject: parsed.data.subject,
          bodyText: parsed.data.bodyText,
          bodyHtml: trackedHtml,
        });

  if (!sendResult.ok) {
    await recordAuditEvent({
      actorUserId: auth.user.id,
      action: "email_mailbox.send",
      module: "email_mailbox",
      targetType: "email_account",
      targetId: account.id,
      status: "error",
      metadata: { provider: account.provider, statusCode: sendResult.statusCode },
    });
    return NextResponse.json(
      { error: sendResult.error ?? "Email provider rejected message.", deliveryState: "failed" },
      { status: sendResult.rateLimited ? 429 : 502 }
    );
  }

  const persistedMsgId = parsed.data.idempotencyKey
    ? `idem-${parsed.data.idempotencyKey}`
    : sendResult.providerMessageId ?? `thrive-${Date.now()}`;

  const { data: savedMsg, error: saveErr } = await supabase
    .from("email_messages")
    .insert({
      account_id: account.id,
      owner_user_id: auth.user.id,
      provider_message_id: persistedMsgId,
      provider_thread_id: `thrive-thread-${Date.now()}`,
      folder: "sent",
      from_email: account.email_address,
      to_emails: [normalizedTo],
      subject: parsed.data.subject,
      snippet: parsed.data.bodyText.slice(0, 300),
      sent_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (saveErr) {
    return NextResponse.json(
      {
        error: "Email was sent by provider but failed to persist in THRIVE log.",
        deliveryState: "unknown",
      },
      { status: 500 }
    );
  }

  try {
    await supabase.from("email_tracking").insert({
      tracking_id: trackingId,
      source_type: "inbox",
      source_id: savedMsg.id,
      recipient_email: normalizedTo,
      subject: parsed.data.subject,
      owner_id: auth.user.id,
    });
  } catch {
    // Tracking telemetry is non-blocking after provider delivery succeeds
  }

  await supabase
    .from("email_accounts")
    .update({
      daily_sent_count: currentDailyCount + 1,
      daily_sent_date: today,
    })
    .eq("id", account.id)
    .eq("owner_user_id", auth.user.id);

  await recordAuditEvent({
    actorUserId: auth.user.id,
    action: "email_mailbox.send",
    module: "email_mailbox",
    targetType: "email_message",
    targetId: savedMsg.id,
    status: "allowed",
    metadata: { provider: account.provider },
  });

  return NextResponse.json(
    {
      id: savedMsg.id,
      deliveryState: "sent",
      providerMessageId: sendResult.providerMessageId,
    },
    { status: 201 }
  );
}

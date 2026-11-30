import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApiRequest, recordAuditEvent } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import {
  isRecipientEligibleForPromotionalEmail,
  type CampaignRecipientEligibilityInput,
} from "@/lib/comms/email-limits";
import { injectTrackingPixelHtml } from "@/lib/comms/tracking";
import { getPublicEnv } from "@/lib/env";
import { createServerSupabaseClient, createServiceRoleSupabaseClient } from "@/lib/supabase/server";

const BATCH_SIZE = 25;

const dispatchSchema = z.object({
  campaignId: z.string().uuid(),
  templateId: z.string().uuid(),
  contactIds: z.array(z.string().uuid()).min(1).max(200),
});

interface RecipientOutcome {
  contactId: string;
  email: string;
  status: "sent" | "failed" | "suppressed" | "skipped_cap" | "deduplicated";
  reason?: string;
}

async function sendViaApprovedBulkProvider(input: {
  from: string;
  to: string;
  subject: string;
  html: string;
}): Promise<{ ok: boolean; providerMessageId?: string; error?: string }> {
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) {
    return { ok: false, error: "Bulk email provider not configured." };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: input.from,
      to: [input.to],
      subject: input.subject,
      html: input.html,
    }),
  });

  if (!res.ok) {
    return { ok: false, error: `Bulk provider returned ${res.status}` };
  }
  const json = (await res.json().catch(() => null)) as { id?: string } | null;
  return { ok: true, providerMessageId: json?.id ?? `bulk-${Date.now()}` };
}

export async function POST(request: Request) {
  const auth = await authorizeApiRequest("marketing", "create");
  if ("response" in auth) return auth.response;

  const parsed = dispatchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed." }, { status: 400 });
  }

  const bulkFrom = process.env.BULK_EMAIL_FROM ?? "";
  const resendKey = process.env.RESEND_API_KEY ?? "";
  if (!resendKey || !bulkFrom) {
    return NextResponse.json(
      {
        error:
          "Approved bulk marketing email provider is not configured. Personal OAuth mailboxes are never used for bulk campaigns.",
      },
      { status: 503 }
    );
  }

  if (isE2ETestAuthEnabled()) {
    return NextResponse.json(
      { error: "Campaign bulk dispatch is disabled in E2E mock mode." },
      { status: 503 }
    );
  }

  const supabase = await createServerSupabaseClient();
  const { data: campaign, error: campErr } = await supabase
    .from("campaigns")
    .select("id, name, status")
    .eq("id", parsed.data.campaignId)
    .single();

  if (campErr || !campaign) {
    return NextResponse.json({ error: "Campaign not found." }, { status: 404 });
  }

  if (campaign.status !== "Approved" && campaign.status !== "Active") {
    return NextResponse.json(
      { error: `Campaign cannot be dispatched while status is ${campaign.status}.` },
      { status: 409 }
    );
  }

  const { data: template, error: tplErr } = await supabase
    .from("email_templates")
    .select("id, name, compiled_html, status")
    .eq("id", parsed.data.templateId)
    .single();

  if (tplErr || !template || template.status === "archived") {
    return NextResponse.json({ error: "Valid email template not found." }, { status: 404 });
  }

  const { data: contacts, error: contErr } = await supabase
    .from("contacts")
    .select("id, email, full_name")
    .in("id", parsed.data.contactIds);

  if (contErr || !contacts) {
    return NextResponse.json({ error: "Failed to load campaign recipients." }, { status: 500 });
  }

  const admin = createServiceRoleSupabaseClient();
  const emails = contacts
    .map((c: { email: string | null }) => c.email?.toLowerCase())
    .filter((e): e is string => Boolean(e));

  const { data: suppressedRows } = await admin
    .from("email_suppression_list")
    .select("email")
    .in("email", emails);
  const suppressedSet = new Set(
    (suppressedRows ?? []).map((r: { email: string }) => r.email.toLowerCase())
  );

  const { data: consentRows } = await admin
    .from("email_consent_records")
    .select("contact_id, consent_status")
    .in("contact_id", parsed.data.contactIds);
  const consentMap = new Map<string, CampaignRecipientEligibilityInput["consentStatus"]>();
  for (const row of consentRows ?? []) {
    consentMap.set(
      String(row.contact_id),
      row.consent_status as CampaignRecipientEligibilityInput["consentStatus"]
    );
  }

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const { data: recentSends } = await admin
    .from("campaign_email_sends")
    .select("recipient_email")
    .in("recipient_email", emails)
    .eq("status", "sent")
    .gte("sent_at", sevenDaysAgo);

  const sendCountMap = new Map<string, number>();
  for (const row of recentSends ?? []) {
    const key = String(row.recipient_email).toLowerCase();
    sendCountMap.set(key, (sendCountMap.get(key) ?? 0) + 1);
  }

  const outcomes: RecipientOutcome[] = [];

  for (let i = 0; i < contacts.length; i += BATCH_SIZE) {
    const batch = contacts.slice(i, i + BATCH_SIZE);
    for (const contact of batch) {
      const email = contact.email?.toLowerCase();
      if (!email) continue;

      const idempotencyKey = `${campaign.id}:${contact.id}`;
      const { data: existingSend } = await admin
        .from("campaign_email_sends")
        .select("id, status")
        .eq("idempotency_key", idempotencyKey)
        .maybeSingle();

      if (existingSend && existingSend.status === "sent") {
        outcomes.push({ contactId: contact.id, email, status: "deduplicated" });
        continue;
      }

      const gate = isRecipientEligibleForPromotionalEmail({
        email,
        consentStatus: consentMap.get(contact.id) ?? "Unknown",
        isSuppressed: suppressedSet.has(email),
        promotionalCountLast7Days: sendCountMap.get(email) ?? 0,
      });

      if (!gate.eligible) {
        const skipStatus = suppressedSet.has(email) ? "suppressed" : "skipped_cap";
        await admin.from("campaign_email_sends").upsert(
          {
            campaign_id: campaign.id,
            contact_id: contact.id,
            recipient_email: email,
            idempotency_key: idempotencyKey,
            status: skipStatus,
            error_message: gate.reason,
            owner_id: auth.user.id,
          },
          { onConflict: "idempotency_key" }
        );
        outcomes.push({ contactId: contact.id, email, status: skipStatus, reason: gate.reason });
        continue;
      }

      const trackingId = randomUUID();
      const trackedHtml = injectTrackingPixelHtml(
        String(template.compiled_html),
        getPublicEnv().NEXT_PUBLIC_APP_URL,
        trackingId,
        false
      );

      const sendResult = await sendViaApprovedBulkProvider({
        from: bulkFrom,
        to: email,
        subject: `${campaign.name}`,
        html: trackedHtml,
      });

      if (sendResult.ok) {
        sendCountMap.set(email, (sendCountMap.get(email) ?? 0) + 1);
        await admin.from("campaign_email_sends").upsert(
          {
            campaign_id: campaign.id,
            contact_id: contact.id,
            recipient_email: email,
            idempotency_key: idempotencyKey,
            status: "sent",
            provider_message_id: sendResult.providerMessageId ?? null,
            sent_at: new Date().toISOString(),
            owner_id: auth.user.id,
          },
          { onConflict: "idempotency_key" }
        );
        await admin.from("email_tracking").insert({
          tracking_id: trackingId,
          source_type: "campaign",
          source_id: campaign.id,
          recipient_email: email,
          subject: `${campaign.name}`,
          owner_id: auth.user.id,
        });
        outcomes.push({ contactId: contact.id, email, status: "sent" });
      } else {
        await admin.from("campaign_email_sends").upsert(
          {
            campaign_id: campaign.id,
            contact_id: contact.id,
            recipient_email: email,
            idempotency_key: idempotencyKey,
            status: "failed",
            error_message: sendResult.error ?? "Provider failure",
            owner_id: auth.user.id,
          },
          { onConflict: "idempotency_key" }
        );
        outcomes.push({
          contactId: contact.id,
          email,
          status: "failed",
          reason: sendResult.error,
        });
      }
    }
  }

  await recordAuditEvent({
    actorUserId: auth.user.id,
    action: "marketing.campaign_dispatch",
    module: "marketing",
    targetType: "campaign",
    targetId: campaign.id,
    status: "allowed",
    metadata: {
      totalAttempted: outcomes.length,
      sent: outcomes.filter((o) => o.status === "sent").length,
      failed: outcomes.filter((o) => o.status === "failed").length,
    },
  });

  return NextResponse.json({
    ok: true,
    campaignId: campaign.id,
    summary: {
      sent: outcomes.filter((o) => o.status === "sent").length,
      failed: outcomes.filter((o) => o.status === "failed").length,
      suppressed: outcomes.filter((o) => o.status === "suppressed").length,
      skippedCap: outcomes.filter((o) => o.status === "skipped_cap").length,
      deduplicated: outcomes.filter((o) => o.status === "deduplicated").length,
    },
    outcomes,
  });
}

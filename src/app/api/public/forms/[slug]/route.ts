import { NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured, getServerSecretKey } from "@/lib/env";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/server";

const MAX_PAYLOAD_BYTES = 50 * 1024; // 50 KB
const SLUG_REGEX = /^[a-z0-9-]{2,100}$/;

const publicFormSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().optional().or(z.literal("")),
  mobile: z.string().trim().max(30).optional(),
  organisation: z.string().trim().max(200).optional(),
  message: z.string().trim().max(2000).optional(),
  consentEnquiry: z.literal(true),
  consentMarketing: z.boolean().default(false),
  honeypot: z.string().optional().default(""),
  renderTimestampMs: z.number().optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  if (!SLUG_REGEX.test(slug)) {
    return NextResponse.json({ error: "Invalid landing page slug." }, { status: 400 });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";
  const rate = checkRateLimit(`public-form:${ip}:${slug}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_PAYLOAD_BYTES) {
    return NextResponse.json({ error: "Payload too large." }, { status: 413 });
  }

  const body = await request.json().catch(() => null);
  const parsed = publicFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please complete all required fields." }, { status: 400 });
  }

  // Anti-spam honeypot & min-submission-time check (opaque response)
  if (parsed.data.honeypot.trim().length > 0) {
    return NextResponse.json({ ok: true, message: "Thank you. Your enquiry has been received." });
  }
  if (parsed.data.renderTimestampMs && Date.now() - parsed.data.renderTimestampMs < 1500) {
    return NextResponse.json({ ok: true, message: "Thank you. Your enquiry has been received." });
  }

  if (!isSupabaseConfigured() || !getServerSecretKey()) {
    return NextResponse.json(
      { error: "Form submission service is awaiting hosted database setup." },
      { status: 503 }
    );
  }

  const admin = createServiceRoleSupabaseClient();
  const { data: page } = await admin
    .from("landing_pages")
    .select("id, status")
    .eq("slug", slug)
    .eq("status", "published")
    .single();

  if (!page) {
    return NextResponse.json({ error: "Landing page not found or unpublished." }, { status: 404 });
  }

  await admin.from("landing_page_submissions").insert({
    landing_page_id: page.id,
    raw_payload_json: {
      fullName: parsed.data.fullName,
      email: parsed.data.email ?? null,
      mobile: parsed.data.mobile ?? null,
      organisation: parsed.data.organisation ?? null,
      message: parsed.data.message ?? null,
    },
    validation_status: "valid",
    consent_enquiry: parsed.data.consentEnquiry,
    consent_marketing: parsed.data.consentMarketing,
  });

  // Opaque confirmation never reveals whether a Contact already exists in CRM
  return NextResponse.json({
    ok: true,
    message: "Thank you. Your enquiry has been received.",
  });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApiRequest } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { getMockStore, newUuid } from "@/lib/data/mock-repo";
import { sanitizeEmailHtml } from "@/lib/security/html-sanitizer";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const createTemplateSchema = z.object({
  name: z.string().trim().min(2).max(160),
  subject: z.string().trim().min(2).max(200),
  mjmlSource: z.string().min(10).max(50_000),
  compiledHtml: z.string().min(10).max(100_000),
});

export async function GET() {
  const auth = await authorizeApiRequest("marketing", "view");
  if ("response" in auth) return auth.response;

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    return NextResponse.json({ data: store.emailTemplates, repository: "mocked" });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("email_templates")
    .select("id, name, category, design_json, compiled_html, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) return NextResponse.json({ error: "Failed to load email templates." }, { status: 500 });

  const mapped = (data ?? []).map((t: Record<string, unknown>) => {
    const design = (t.design_json as { subject?: string; mjmlSource?: string } | null) ?? {};
    return {
      id: String(t.id),
      name: String(t.name ?? ""),
      subject: design.subject ?? String(t.category ?? "THRIVE Template"),
      mjml_source: design.mjmlSource ?? "",
      compiled_html: String(t.compiled_html ?? ""),
    };
  });

  return NextResponse.json({ data: mapped });
}

export async function POST(request: Request) {
  const auth = await authorizeApiRequest("marketing", "create");
  if ("response" in auth) return auth.response;

  const parsed = createTemplateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });

  const { sanitizedHtml } = sanitizeEmailHtml(parsed.data.compiledHtml);

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const id = newUuid();
    store.emailTemplates.unshift({
      id,
      name: parsed.data.name,
      subject: parsed.data.subject,
      mjml_source: parsed.data.mjmlSource,
      compiled_html: sanitizedHtml,
      owner_id: auth.user.id,
      created_at: new Date().toISOString(),
    });
    return NextResponse.json({ id }, { status: 201 });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("email_templates")
    .insert({
      name: parsed.data.name,
      category: "Marketing",
      editor_mode: "visual_blocks",
      design_json: { subject: parsed.data.subject, mjmlSource: parsed.data.mjmlSource },
      compiled_html: sanitizedHtml,
      owner_id: auth.user.id,
    })
    .select("id")
    .single();

  if (error) return NextResponse.json({ error: "Failed to save email template." }, { status: 500 });
  return NextResponse.json({ id: data.id }, { status: 201 });
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApiRequest } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { getMockStore, newUuid } from "@/lib/data/mock-repo";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const createLandingPageSchema = z.object({
  title: z.string().trim().min(3).max(200),
  slug: z.string().trim().regex(/^[a-z0-9-]{2,100}$/, "Slug must be lowercase alphanumeric with hyphens."),
  htmlContent: z.string().min(10).max(100_000),
  formEnabled: z.boolean().default(true),
});

const updateLandingPageSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(3).max(200).optional(),
  htmlContent: z.string().min(10).max(100_000).optional(),
  status: z.enum(["draft", "published", "unpublished", "archived"]).optional(),
  formEnabled: z.boolean().optional(),
  bumpVersion: z.boolean().optional(),
});

export async function GET() {
  const auth = await authorizeApiRequest("marketing", "view");
  if ("response" in auth) return auth.response;

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    return NextResponse.json({
      data: store.landingPages,
      submissions: store.landingSubmissions,
      repository: "mocked",
    });
  }

  const supabase = await createServerSupabaseClient();
  const [pagesRes, subsRes] = await Promise.all([
    supabase
      .from("landing_pages")
      .select("id, title, slug, status, draft_version_id, landing_page_versions(version_number, html_source)")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("landing_page_submissions")
      .select("id, landing_page_id, raw_payload_json, submitted_at")
      .order("submitted_at", { ascending: false })
      .limit(50),
  ]);

  if (pagesRes.error) {
    return NextResponse.json({ error: "Failed to load landing pages." }, { status: 500 });
  }

  const mappedPages = (pagesRes.data ?? []).map((p: Record<string, unknown>) => {
    const versions = Array.isArray(p.landing_page_versions)
      ? (p.landing_page_versions as Array<{ version_number: number; html_source: string }>)
      : [];
    const latest = versions[versions.length - 1];
    return {
      id: String(p.id),
      title: String(p.title ?? ""),
      slug: String(p.slug ?? ""),
      status: String(p.status ?? "draft"),
      version: latest?.version_number ?? 1,
      html_content: latest?.html_source ?? "",
      form_enabled: true,
    };
  });

  const mappedSubs = (subsRes.data ?? []).map((s: Record<string, unknown>) => {
    const payload = (s.raw_payload_json as { fullName?: string; email?: string; organisation?: string } | null) ?? {};
    return {
      id: String(s.id),
      landing_page_id: String(s.landing_page_id),
      full_name: payload.fullName ?? "Prospect",
      email: payload.email ?? null,
      organisation: payload.organisation ?? null,
    };
  });

  return NextResponse.json({ data: mappedPages, submissions: mappedSubs });
}

export async function POST(request: Request) {
  const auth = await authorizeApiRequest("marketing", "create");
  if ("response" in auth) return auth.response;

  const parsed = createLandingPageSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    if (store.landingPages.some((lp) => lp.slug === parsed.data.slug)) {
      return NextResponse.json({ error: "A landing page with this slug already exists." }, { status: 409 });
    }
    const id = newUuid();
    store.landingPages.unshift({
      id,
      title: parsed.data.title,
      slug: parsed.data.slug,
      status: "draft",
      version: 1,
      html_content: parsed.data.htmlContent,
      form_enabled: parsed.data.formEnabled,
      owner_id: auth.user.id,
      created_at: new Date().toISOString(),
    });
    return NextResponse.json({ id }, { status: 201 });
  }

  const supabase = await createServerSupabaseClient();
  const { data: page, error: pageErr } = await supabase
    .from("landing_pages")
    .insert({
      title: parsed.data.title,
      slug: parsed.data.slug,
      status: "draft",
      owner_id: auth.user.id,
    })
    .select("id")
    .single();

  if (pageErr || !page) {
    return NextResponse.json({ error: "Failed to create landing page." }, { status: 500 });
  }

  const { data: version } = await supabase
    .from("landing_page_versions")
    .insert({
      landing_page_id: page.id,
      version_number: 1,
      html_source: parsed.data.htmlContent,
      created_by: auth.user.id,
    })
    .select("id")
    .single();

  if (version) {
    await supabase
      .from("landing_pages")
      .update({ draft_version_id: version.id })
      .eq("id", page.id);
  }

  return NextResponse.json({ id: page.id }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await authorizeApiRequest("marketing", "edit");
  if ("response" in auth) return auth.response;

  const parsed = updateLandingPageSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const row = store.landingPages.find((lp) => lp.id === parsed.data.id);
    if (!row) return NextResponse.json({ error: "Landing page not found." }, { status: 404 });
    if (parsed.data.title) row.title = parsed.data.title;
    if (parsed.data.htmlContent) row.html_content = parsed.data.htmlContent;
    if (parsed.data.status) {
      row.status = parsed.data.status === "unpublished" ? "draft" : parsed.data.status;
    }
    if (parsed.data.formEnabled !== undefined) row.form_enabled = parsed.data.formEnabled;
    if (parsed.data.bumpVersion) row.version += 1;
    return NextResponse.json({ ok: true, id: row.id, version: row.version, status: row.status });
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("landing_pages")
    .update({
      ...(parsed.data.title ? { title: parsed.data.title } : {}),
      ...(parsed.data.status ? { status: parsed.data.status } : {}),
    })
    .eq("id", parsed.data.id);

  if (error) return NextResponse.json({ error: "Failed to update landing page." }, { status: 500 });
  return NextResponse.json({ ok: true, id: parsed.data.id });
}

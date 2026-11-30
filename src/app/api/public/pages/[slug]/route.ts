import { NextResponse } from "next/server";
import { getServerSecretKey, isSupabaseConfigured } from "@/lib/env";
import { escapeHtml } from "@/lib/security/escape-html";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/server";

const SLUG_REGEX = /^[a-z0-9-]{2,100}$/;

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  if (!SLUG_REGEX.test(slug)) {
    return NextResponse.json({ error: "Invalid landing page slug." }, { status: 400 });
  }

  if (!isSupabaseConfigured() || !getServerSecretKey()) {
    return NextResponse.json(
      { error: "Public landing page service awaiting hosted database secret key." },
      { status: 503 }
    );
  }

  const admin = createServiceRoleSupabaseClient();
  const { data: page } = await admin
    .from("landing_pages")
    .select("id, title, status, published_version_id")
    .eq("slug", slug)
    .eq("status", "published")
    .single();

  if (!page || !page.published_version_id) {
    return NextResponse.json({ error: "Landing page not found or unpublished." }, { status: 404 });
  }

  const { data: version } = await admin
    .from("landing_page_versions")
    .select("html_source, css_source")
    .eq("id", page.published_version_id)
    .single();

  if (!version) {
    return NextResponse.json({ error: "Published snapshot missing." }, { status: 404 });
  }

  const safeTitle = escapeHtml(String(page.title ?? "THRIVE Landing Page"));
  const safeCss = String(version.css_source ?? "").replace(/<\/style/gi, "<\\/style");
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${safeTitle}</title><style>${safeCss}</style></head><body>${version.html_source}</body></html>`;
  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": "sandbox allow-forms allow-scripts; default-src 'self' 'unsafe-inline';",
    },
  });
}

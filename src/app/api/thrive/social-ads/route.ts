import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApiRequest } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { getMockStore, newUuid } from "@/lib/data/mock-repo";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const createSocialOrAdSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("post"),
    platform: z.enum(["LinkedIn", "Instagram", "YouTube", "X"]),
    title: z.string().trim().min(3).max(160),
    caption: z.string().trim().min(3).max(2000),
    scheduledFor: z.string(),
  }),
  z.object({
    kind: z.literal("ad"),
    platform: z.enum(["Meta Ads", "Google Ads", "LinkedIn Ads"]),
    name: z.string().trim().min(3).max(160),
    budget: z.number().min(0),
  }),
]);

const updateSocialOrAdSchema = z.object({
  kind: z.enum(["post", "ad"]),
  id: z.string().uuid(),
  status: z.string().min(2),
});

export async function GET() {
  const auth = await authorizeApiRequest("marketing", "view");
  if ("response" in auth) return auth.response;

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    return NextResponse.json({
      posts: store.socialPosts,
      ads: store.adCampaigns,
      repository: "mocked",
    });
  }

  const supabase = await createServerSupabaseClient();
  const [postsRes, adsRes] = await Promise.all([
    supabase
      .from("social_content_posts")
      .select("id, title, category, caption, planned_at, status")
      .order("planned_at", { ascending: true })
      .limit(50),
    supabase
      .from("advertising_campaigns")
      .select("id, platform, name, planned_budget, actual_spend, status")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  if (postsRes.error) {
    return NextResponse.json({ error: "Failed to load social & ads data." }, { status: 500 });
  }

  const mappedPosts = (postsRes.data ?? []).map((p: Record<string, unknown>) => ({
    id: String(p.id),
    platform: String(p.category ?? "LinkedIn"),
    title: String(p.title ?? ""),
    caption: String(p.caption ?? ""),
    scheduled_for: String(p.planned_at ?? ""),
    status: String(p.status ?? "Draft"),
  }));

  const mappedAds = (adsRes.data ?? []).map((a: Record<string, unknown>) => ({
    id: String(a.id),
    platform: String(a.platform ?? "LinkedIn Ads"),
    name: String(a.name ?? ""),
    budget: Number(a.planned_budget ?? 0),
    spend: Number(a.actual_spend ?? 0),
    impressions: 0,
    clicks: 0,
    leads_generated: 0,
    status: String(a.status ?? "Planned"),
  }));

  return NextResponse.json({ posts: mappedPosts, ads: mappedAds });
}

export async function POST(request: Request) {
  const auth = await authorizeApiRequest("marketing", "create");
  if ("response" in auth) return auth.response;

  const parsed = createSocialOrAdSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const id = newUuid();
    if (parsed.data.kind === "post") {
      store.socialPosts.unshift({
        id,
        platform: parsed.data.platform,
        title: parsed.data.title,
        caption: parsed.data.caption,
        scheduled_for: parsed.data.scheduledFor,
        status: "Draft",
        owner_id: auth.user.id,
        created_at: new Date().toISOString(),
      });
    } else {
      store.adCampaigns.unshift({
        id,
        platform: parsed.data.platform,
        name: parsed.data.name,
        budget: parsed.data.budget,
        spend: 0,
        impressions: 0,
        clicks: 0,
        leads_generated: 0,
        status: parsed.data.budget > 0 ? "Pending Approval" : "Active",
        owner_id: auth.user.id,
        created_at: new Date().toISOString(),
      });
    }
    return NextResponse.json({ id }, { status: 201 });
  }

  const supabase = await createServerSupabaseClient();
  if (parsed.data.kind === "post") {
    const { data, error } = await supabase
      .from("social_content_posts")
      .insert({
        title: parsed.data.title,
        category: parsed.data.platform,
        caption: parsed.data.caption,
        planned_at: parsed.data.scheduledFor,
        status: "Draft",
        owner_id: auth.user.id,
      })
      .select("id")
      .single();
    if (error) return NextResponse.json({ error: "Failed to schedule social post." }, { status: 500 });
    return NextResponse.json({ id: data.id }, { status: 201 });
  }

  const { data, error } = await supabase
    .from("advertising_campaigns")
    .insert({
      platform: parsed.data.platform,
      name: parsed.data.name,
      planned_budget: parsed.data.budget,
      status: parsed.data.budget > 0 ? "Approval Pending" : "Active",
      owner_id: auth.user.id,
    })
    .select("id")
    .single();

  if (error) return NextResponse.json({ error: "Failed to create ad campaign." }, { status: 500 });
  return NextResponse.json({ id: data.id }, { status: 201 });
}

export async function PATCH(request: Request) {
  const parsed = updateSocialOrAdSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });

  const action = parsed.data.status === "Approved" || parsed.data.status === "Active" ? "approve" : "edit";
  const auth = await authorizeApiRequest("marketing", action);
  if ("response" in auth) return auth.response;

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    if (parsed.data.kind === "post") {
      const row = store.socialPosts.find((p) => p.id === parsed.data.id);
      if (!row) return NextResponse.json({ error: "Post not found." }, { status: 404 });
      row.status = parsed.data.status as "Draft" | "Approved" | "Published";
    } else {
      const row = store.adCampaigns.find((a) => a.id === parsed.data.id);
      if (!row) return NextResponse.json({ error: "Ad campaign not found." }, { status: 404 });
      row.status = parsed.data.status as "Pending Approval" | "Active" | "Paused";
    }
    return NextResponse.json({ ok: true });
  }

  const supabase = await createServerSupabaseClient();
  const table = parsed.data.kind === "post" ? "social_content_posts" : "advertising_campaigns";
  const { error } = await supabase
    .from(table)
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.id);

  if (error) return NextResponse.json({ error: "Failed to update social/ad item." }, { status: 500 });
  return NextResponse.json({ ok: true });
}

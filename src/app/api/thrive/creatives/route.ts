import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApiRequest } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { POSTER_IMAGE_MAX_BYTES } from "@/lib/creative/upload-policy";
import { getMockStore, newUuid } from "@/lib/data/mock-repo";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const saveCreativeSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(80).default("General"),
  widthPx: z.number().int().min(100).max(4000).default(1080),
  heightPx: z.number().int().min(100).max(4000).default(1080),
  canvasJson: z.record(z.string(), z.unknown()),
});

export async function GET() {
  const auth = await authorizeApiRequest("marketing", "view");
  if ("response" in auth) return auth.response;

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    return NextResponse.json({ data: store.creatives, repository: "mocked" });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("creative_designs")
    .select("id, title, preset_type, width_px, height_px, design_json, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) return NextResponse.json({ error: "Failed to load creative designs." }, { status: 500 });

  const mapped = (data ?? []).map((d: Record<string, unknown>) => ({
    id: String(d.id),
    title: String(d.title ?? ""),
    category: String(d.preset_type ?? "General"),
    canvas_json: (d.design_json as Record<string, unknown>) ?? {},
  }));

  return NextResponse.json({ data: mapped });
}

export async function POST(request: Request) {
  const auth = await authorizeApiRequest("marketing", "create");
  if ("response" in auth) return auth.response;

  const parsed = saveCreativeSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });

  const serialized = JSON.stringify(parsed.data.canvasJson);
  const byteSize = Buffer.byteLength(serialized, "utf8");
  if (byteSize > POSTER_IMAGE_MAX_BYTES) {
    return NextResponse.json({ error: "Design payload exceeds 5 MB limit." }, { status: 413 });
  }

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    if (parsed.data.id) {
      const existing = store.creatives.find((c) => c.id === parsed.data.id);
      if (existing) {
        existing.title = parsed.data.title;
        existing.category = parsed.data.category;
        existing.canvas_json = parsed.data.canvasJson;
        existing.asset_size_bytes = byteSize;
        return NextResponse.json({ id: existing.id });
      }
    }
    const id = newUuid();
    store.creatives.unshift({
      id,
      title: parsed.data.title,
      category: parsed.data.category,
      canvas_json: parsed.data.canvasJson,
      asset_size_bytes: byteSize,
      owner_id: auth.user.id,
      created_at: new Date().toISOString(),
    });
    return NextResponse.json({ id }, { status: 201 });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("creative_designs")
    .insert({
      title: parsed.data.title,
      preset_type: parsed.data.category,
      width_px: parsed.data.widthPx,
      height_px: parsed.data.heightPx,
      design_json: parsed.data.canvasJson,
      status: "saved",
      owner_id: auth.user.id,
    })
    .select("id")
    .single();

  if (error) return NextResponse.json({ error: "Failed to save creative design." }, { status: 500 });
  return NextResponse.json({ id: data.id }, { status: 201 });
}

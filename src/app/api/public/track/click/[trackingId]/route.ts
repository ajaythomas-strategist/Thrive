import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { isValidTrackingId } from "@/lib/comms/tracking";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/server";

export async function GET(
  request: Request,
  context: { params: Promise<{ trackingId: string }> }
) {
  const { trackingId } = await context.params;
  const { searchParams } = new URL(request.url);
  const rawTarget = searchParams.get("url") ?? "";

  let safeTarget: URL | null = null;
  try {
    const parsed = new URL(rawTarget);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      safeTarget = parsed;
    }
  } catch {
    safeTarget = null;
  }

  if (!safeTarget) {
    return NextResponse.json({ error: "Invalid redirect URL." }, { status: 400 });
  }

  if (isValidTrackingId(trackingId) && isSupabaseConfigured()) {
    try {
      const admin = createServiceRoleSupabaseClient();
      const { data: existing } = await admin
        .from("email_tracking")
        .select("id, click_count")
        .eq("tracking_id", trackingId)
        .maybeSingle();

      if (existing) {
        await admin
          .from("email_tracking")
          .update({
            click_count: Number(existing.click_count ?? 0) + 1,
            last_clicked_at: new Date().toISOString(),
          })
          .eq("id", existing.id);
      }
    } catch {
      // Never block link navigation on telemetry errors
    }
  }

  return NextResponse.redirect(safeTarget.toString(), { status: 302 });
}

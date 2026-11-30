import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { isValidTrackingId, TRANSPARENT_GIF_BYTES } from "@/lib/comms/tracking";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/server";

const GIF_HEADERS = {
  "Content-Type": "image/gif",
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

export async function GET(
  request: Request,
  context: { params: Promise<{ trackingId: string }> }
) {
  const { trackingId } = await context.params;

  if (isValidTrackingId(trackingId) && isSupabaseConfigured()) {
    try {
      const admin = createServiceRoleSupabaseClient();
      const { data: existing } = await admin
        .from("email_tracking")
        .select("id, opened_at, open_count")
        .eq("tracking_id", trackingId)
        .maybeSingle();

      if (existing) {
        const now = new Date().toISOString();
        const ua = (request.headers.get("user-agent") ?? "").slice(0, 200);
        await admin
          .from("email_tracking")
          .update({
            opened_at: existing.opened_at ?? now,
            open_count: Number(existing.open_count ?? 0) + 1,
            last_opened_at: now,
            last_user_agent: ua || null,
          })
          .eq("id", existing.id);
      }
    } catch {
      // Never fail pixel delivery on telemetry errors
    }
  }

  return new NextResponse(TRANSPARENT_GIF_BYTES, { status: 200, headers: GIF_HEADERS });
}

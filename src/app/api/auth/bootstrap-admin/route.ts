import { NextResponse } from "next/server";
import { getServerEnv, getServerSecretKey, isSupabaseConfigured } from "@/lib/env";
import { recordAuditEvent } from "@/lib/auth/session";
import { createServerSupabaseClient, createServiceRoleSupabaseClient } from "@/lib/supabase/server";

/**
 * One-time Super Admin bootstrap endpoint.
 * Never invents or hardcodes an admin email; relies strictly on INITIAL_SUPER_ADMIN_EMAIL.
 */
export async function POST() {
  const env = getServerEnv();

  if (!env.INITIAL_SUPER_ADMIN_EMAIL) {
    return NextResponse.json(
      { error: "Bootstrap pending: INITIAL_SUPER_ADMIN_EMAIL is not configured." },
      { status: 503 }
    );
  }

  if (!isSupabaseConfigured() || !getServerSecretKey()) {
    return NextResponse.json(
      { error: "Supabase credentials are not configured yet." },
      { status: 503 }
    );
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const admin = createServiceRoleSupabaseClient();
  const { data: promoted, error } = await admin.rpc("bootstrap_super_admin", {
    p_user_id: user.id,
    p_expected_email: env.INITIAL_SUPER_ADMIN_EMAIL,
  });

  if (error || !promoted) {
    await recordAuditEvent({
      actorUserId: user.id,
      action: "auth.bootstrap_super_admin",
      module: "auth",
      status: "denied",
      metadata: { reason: error?.message ?? "already_bootstrapped_or_mismatch" },
    });
    return NextResponse.json(
      { error: "Bootstrap denied or already completed." },
      { status: 403 }
    );
  }

  return NextResponse.json({ ok: true, message: "Super Admin bootstrap completed." });
}

import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { recordAuditEvent } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validation/auth";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Authentication service is awaiting M8 Supabase configuration." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid email or password format." },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error || !data.user) {
    await recordAuditEvent({
      actorUserId: null,
      action: "auth.login",
      module: "auth",
      status: "denied",
      metadata: { reason: "invalid_credentials" },
    });
    // Generic message to prevent account enumeration
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  // Enforce invitation-only & active-user check in thrive.users
  const { data: thriveUser } = await supabase
    .from("users")
    .select("id, status")
    .eq("id", data.user.id)
    .single();

  if (!thriveUser || thriveUser.status !== "active") {
    await supabase.auth.signOut();
    await recordAuditEvent({
      actorUserId: data.user.id,
      action: "auth.login",
      module: "auth",
      status: "denied",
      metadata: { reason: "account_not_active" },
    });
    return NextResponse.json(
      { error: "Account is not active or not invited to THRIVE." },
      { status: 403 }
    );
  }

  await recordAuditEvent({
    actorUserId: data.user.id,
    action: "auth.login",
    module: "auth",
    status: "allowed",
  });

  return NextResponse.json({ ok: true });
}

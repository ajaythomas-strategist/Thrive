import { NextResponse } from "next/server";
import { isSupabaseConfigured, getServerSecretKey } from "@/lib/env";
import { verifyUnsubscribeToken } from "@/lib/security/rate-limit";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");
  const email = searchParams.get("email");

  if (!token || token.length < 16 || !email) {
    return NextResponse.json({ error: "Invalid unsubscribe token." }, { status: 400 });
  }

  if (!isSupabaseConfigured() || !getServerSecretKey()) {
    return NextResponse.json(
      { error: "Unsubscribe service awaiting hosted database secret key." },
      { status: 503 }
    );
  }

  if (!verifyUnsubscribeToken(email, token)) {
    return NextResponse.json({ error: "Invalid or tampered unsubscribe signature." }, { status: 403 });
  }

  const admin = createServiceRoleSupabaseClient();
  await admin.from("email_suppression_list").upsert(
    { email: email.trim().toLowerCase(), reason: "unsubscribed" },
    { onConflict: "email" }
  );

  return NextResponse.json({
    ok: true,
    message: "You have been unsubscribed from promotional THRIVE emails.",
  });
}

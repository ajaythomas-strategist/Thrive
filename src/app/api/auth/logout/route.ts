import { NextResponse } from "next/server";
import { E2E_COOKIE_NAME } from "@/lib/auth/test-auth";
import { isSupabaseConfigured } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function POST() {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut().catch(() => null);
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(E2E_COOKIE_NAME);
  return response;
}

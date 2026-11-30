import { NextResponse } from "next/server";
import { getPublicEnv, isSupabaseConfigured } from "@/lib/env";

export async function GET() {
  const env = getPublicEnv();
  return NextResponse.json({
    status: "ok",
    app: env.NEXT_PUBLIC_APP_NAME,
    supabaseConfigured: isSupabaseConfigured(),
    timestamp: new Date().toISOString(),
  });
}

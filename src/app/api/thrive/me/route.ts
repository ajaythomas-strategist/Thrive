import { NextResponse } from "next/server";
import { authorizeApiRequest } from "@/lib/auth/session";

export async function GET() {
  const auth = await authorizeApiRequest("dashboard", "view");
  if ("response" in auth) {
    return auth.response;
  }
  return NextResponse.json({ user: auth.user });
}

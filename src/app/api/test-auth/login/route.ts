import { NextResponse } from "next/server";
import { createE2ESessionToken, E2E_COOKIE_NAME, isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { E2E_TEST_USERS } from "@/lib/data/mock-repo";
import type { ThriveRole } from "@/lib/rbac/types";

export async function POST(request: Request) {
  if (!isE2ETestAuthEnabled()) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const body = (await request.json().catch(() => null)) as {
    secret?: string;
    role?: ThriveRole;
  } | null;

  if (!body?.secret || body.secret !== process.env.THRIVE_E2E_TEST_SECRET) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const role: ThriveRole = body.role && body.role in E2E_TEST_USERS ? body.role : "super_admin";
  const user = E2E_TEST_USERS[role];
  const token = await createE2ESessionToken(user);

  const response = NextResponse.json({ ok: true, user });
  response.cookies.set(E2E_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 4,
  });
  return response;
}

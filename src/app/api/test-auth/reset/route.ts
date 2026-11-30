import { NextResponse } from "next/server";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { resetMockStore } from "@/lib/data/mock-repo";

export async function POST(request: Request) {
  if (!isE2ETestAuthEnabled()) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const body = (await request.json().catch(() => null)) as { secret?: string } | null;
  if (!body?.secret || body.secret !== process.env.THRIVE_E2E_TEST_SECRET) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  resetMockStore();
  return NextResponse.json({ ok: true });
}

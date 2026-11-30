import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApiRequest, recordAuditEvent } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { getMockStore, newUuid } from "@/lib/data/mock-repo";
import { THRIVE_ROLES, USER_STATUSES } from "@/lib/rbac/types";
import { createServerSupabaseClient, createServiceRoleSupabaseClient } from "@/lib/supabase/server";
import { inviteUserSchema } from "@/lib/validation/auth";

const updateUserSchema = z.object({
  id: z.string().uuid(),
  role: z.enum(THRIVE_ROLES).optional(),
  status: z.enum(USER_STATUSES).optional(),
});

export async function GET() {
  const auth = await authorizeApiRequest("user_management", "view");
  if ("response" in auth) {
    return auth.response;
  }

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    return NextResponse.json({ users: store.users, repository: "mocked" });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("users")
    .select("id, email, full_name, status, division, created_at")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({ error: "Failed to load users." }, { status: 500 });
  }

  return NextResponse.json({ users: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await authorizeApiRequest("user_management", "manage");
  if ("response" in auth) {
    return auth.response;
  }

  const body = await request.json().catch(() => null);
  const parsed = inviteUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const id = newUuid();
    store.users.unshift({
      id,
      email: parsed.data.email,
      full_name: parsed.data.fullName,
      role: parsed.data.role,
      division: parsed.data.division,
      status: "invited",
      created_at: new Date().toISOString(),
    });
    return NextResponse.json({ ok: true, userId: id }, { status: 201 });
  }

  const admin = createServiceRoleSupabaseClient();
  const { data: invited, error: inviteErr } = await admin.auth.admin.inviteUserByEmail(
    parsed.data.email
  );

  if (inviteErr || !invited.user) {
    await recordAuditEvent({
      actorUserId: auth.user.id,
      action: "user_management.invite",
      module: "user_management",
      status: "error",
      metadata: { reason: inviteErr?.message ?? "invite_failed" },
    });
    return NextResponse.json({ error: "Failed to invite user." }, { status: 500 });
  }

  await recordAuditEvent({
    actorUserId: auth.user.id,
    action: "user_management.invite",
    module: "user_management",
    targetType: "user",
    targetId: invited.user.id,
    status: "allowed",
    metadata: { role: parsed.data.role, division: parsed.data.division },
  });

  return NextResponse.json({ ok: true, userId: invited.user.id }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await authorizeApiRequest("user_management", "manage");
  if ("response" in auth) return auth.response;

  const parsed = updateUserSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const row = store.users.find((u) => u.id === parsed.data.id);
    if (!row) return NextResponse.json({ error: "User not found." }, { status: 404 });
    if (parsed.data.role) row.role = parsed.data.role;
    if (parsed.data.status) row.status = parsed.data.status;
    return NextResponse.json({ ok: true, id: row.id });
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("users")
    .update({
      ...(parsed.data.status ? { status: parsed.data.status } : {}),
    })
    .eq("id", parsed.data.id);

  if (error) return NextResponse.json({ error: "Failed to update user." }, { status: 500 });
  return NextResponse.json({ ok: true, id: parsed.data.id });
}

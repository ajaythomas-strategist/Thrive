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
  division: z
    .enum(["Admin", "Management", "Marketing", "Sales", "Training BD", "Project BD", "General"])
    .optional(),
});

async function compensatePartialInvite(
  admin: ReturnType<typeof createServiceRoleSupabaseClient>,
  userId: string
): Promise<void> {
  try {
    await admin
      .schema("shared")
      .from("app_memberships")
      .delete()
      .eq("user_id", userId)
      .eq("app_code", "thrive");
    await admin.from("user_roles").delete().eq("user_id", userId);
    await admin.from("users").delete().eq("id", userId);
    await admin.auth.admin.deleteUser(userId);
  } catch (cleanupErr) {
    console.error("[THRIVE_INVITE_COMPENSATION_ERROR]", cleanupErr);
  }
}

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

  if (parsed.data.role === "super_admin" && auth.user.role !== "super_admin") {
    await recordAuditEvent({
      actorUserId: auth.user.id,
      action: "user_management.invite",
      module: "user_management",
      status: "denied",
      metadata: { reason: "super_admin_escalation_blocked" },
    });
    return NextResponse.json(
      { error: "Only an active Super Admin can assign the super_admin role." },
      { status: 403 }
    );
  }

  const normalizedEmail = parsed.data.email.trim().toLowerCase();

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    if (store.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return NextResponse.json({ error: "User with this email already exists." }, { status: 409 });
    }
    const id = newUuid();
    store.users.unshift({
      id,
      email: normalizedEmail,
      full_name: parsed.data.fullName,
      role: parsed.data.role,
      division: parsed.data.division,
      status: "invited",
      created_at: new Date().toISOString(),
    });
    return NextResponse.json({ ok: true, userId: id }, { status: 201 });
  }

  const admin = createServiceRoleSupabaseClient();

  const { data: existingUser } = await admin
    .from("users")
    .select("id")
    .eq("email", normalizedEmail)
    .maybeSingle();

  if (existingUser) {
    return NextResponse.json({ error: "User with this email is already provisioned." }, { status: 409 });
  }

  const { data: roleRow, error: roleErr } = await admin
    .from("roles")
    .select("id, code")
    .eq("code", parsed.data.role)
    .single();

  if (roleErr || !roleRow) {
    return NextResponse.json({ error: "Invalid THRIVE role specified." }, { status: 400 });
  }

  const { data: invited, error: inviteErr } = await admin.auth.admin.inviteUserByEmail(
    normalizedEmail,
    { data: { full_name: parsed.data.fullName } }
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

  const userId = invited.user.id;

  const { error: userErr } = await admin.from("users").upsert(
    {
      id: userId,
      email: normalizedEmail,
      full_name: parsed.data.fullName,
      status: "invited",
      division: parsed.data.division,
      invited_by: auth.user.id,
    },
    { onConflict: "id" }
  );

  if (userErr) {
    await compensatePartialInvite(admin, userId);
    await recordAuditEvent({
      actorUserId: auth.user.id,
      action: "user_management.invite",
      module: "user_management",
      targetType: "user",
      targetId: userId,
      status: "error",
      metadata: { stage: "thrive.users", reason: userErr.message },
    });
    return NextResponse.json({ error: "Failed to provision THRIVE user profile." }, { status: 500 });
  }

  const { error: userRoleErr } = await admin.from("user_roles").upsert(
    {
      user_id: userId,
      role_id: roleRow.id,
      assigned_by: auth.user.id,
    },
    { onConflict: "user_id,role_id" }
  );

  if (userRoleErr) {
    await compensatePartialInvite(admin, userId);
    await recordAuditEvent({
      actorUserId: auth.user.id,
      action: "user_management.invite",
      module: "user_management",
      targetType: "user",
      targetId: userId,
      status: "error",
      metadata: { stage: "thrive.user_roles", reason: userRoleErr.message },
    });
    return NextResponse.json({ error: "Failed to assign THRIVE role." }, { status: 500 });
  }

  const { error: membershipErr } = await admin
    .schema("shared")
    .from("app_memberships")
    .upsert(
      {
        user_id: userId,
        app_code: "thrive",
        is_enabled: true,
      },
      { onConflict: "user_id,app_code" }
    );

  if (membershipErr) {
    await compensatePartialInvite(admin, userId);
    await recordAuditEvent({
      actorUserId: auth.user.id,
      action: "user_management.invite",
      module: "user_management",
      targetType: "user",
      targetId: userId,
      status: "error",
      metadata: { stage: "shared.app_memberships", reason: membershipErr.message },
    });
    return NextResponse.json({ error: "Failed to provision THRIVE app membership." }, { status: 500 });
  }

  await recordAuditEvent({
    actorUserId: auth.user.id,
    action: "user_management.invite",
    module: "user_management",
    targetType: "user",
    targetId: userId,
    status: "allowed",
    metadata: { role: parsed.data.role, division: parsed.data.division },
  });

  return NextResponse.json({ ok: true, userId }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await authorizeApiRequest("user_management", "manage");
  if ("response" in auth) return auth.response;

  const parsed = updateUserSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });

  if (parsed.data.id === auth.user.id && parsed.data.status && parsed.data.status !== "active") {
    return NextResponse.json(
      { error: "Cannot deactivate or suspend your own active account." },
      { status: 400 }
    );
  }

  if (parsed.data.role === "super_admin" && auth.user.role !== "super_admin") {
    return NextResponse.json(
      { error: "Only an active Super Admin can assign the super_admin role." },
      { status: 403 }
    );
  }

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    const row = store.users.find((u) => u.id === parsed.data.id);
    if (!row) return NextResponse.json({ error: "User not found." }, { status: 404 });
    if (
      row.role === "super_admin" &&
      ((parsed.data.status && parsed.data.status !== "active") ||
        (parsed.data.role && parsed.data.role !== "super_admin"))
    ) {
      const activeSuperAdmins = store.users.filter(
        (u) => u.role === "super_admin" && u.status === "active"
      ).length;
      if (activeSuperAdmins <= 1) {
        return NextResponse.json(
          { error: "Cannot deactivate or demote the last active Super Admin." },
          { status: 409 }
        );
      }
    }
    if (parsed.data.role) row.role = parsed.data.role;
    if (parsed.data.status) row.status = parsed.data.status;
    if (parsed.data.division) row.division = parsed.data.division;
    return NextResponse.json({ ok: true, id: row.id });
  }

  const admin = createServiceRoleSupabaseClient();
  const { data: targetUser } = await admin
    .from("users")
    .select("id, status, division")
    .eq("id", parsed.data.id)
    .maybeSingle();

  if (!targetUser) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  const { data: currentRoles } = await admin
    .from("user_roles")
    .select("role_id, roles(code)")
    .eq("user_id", parsed.data.id);

  const isCurrentlySuperAdmin = (currentRoles ?? []).some((r: Record<string, unknown>) => {
    const rolesObj = r.roles as { code?: string } | Array<{ code?: string }> | null;
    if (Array.isArray(rolesObj)) return rolesObj.some((x) => x.code === "super_admin");
    return rolesObj?.code === "super_admin";
  });

  const demotingOrDeactivatingSuperAdmin =
    isCurrentlySuperAdmin &&
    ((parsed.data.status && parsed.data.status !== "active") ||
      (parsed.data.role && parsed.data.role !== "super_admin"));

  if (demotingOrDeactivatingSuperAdmin) {
    const { data: superAdminRole } = await admin
      .from("roles")
      .select("id")
      .eq("code", "super_admin")
      .single();

    if (superAdminRole) {
      const { data: activeSuperAdminLinks } = await admin
        .from("user_roles")
        .select("user_id, users!inner(status)")
        .eq("role_id", superAdminRole.id)
        .eq("users.status", "active");

      if ((activeSuperAdminLinks?.length ?? 0) <= 1) {
        return NextResponse.json(
          { error: "Cannot deactivate or demote the last active Super Admin." },
          { status: 409 }
        );
      }
    }
  }

  let newRoleRow: { id: string; code: string } | null = null;
  if (parsed.data.role) {
    const { data: roleRow, error: roleErr } = await admin
      .from("roles")
      .select("id, code")
      .eq("code", parsed.data.role)
      .single();
    if (roleErr || !roleRow) {
      return NextResponse.json({ error: "Invalid THRIVE role specified." }, { status: 400 });
    }
    newRoleRow = roleRow;
  }

  const nextStatus = parsed.data.status ?? targetUser.status;
  const userUpdates: Record<string, unknown> = {};
  if (parsed.data.status) {
    userUpdates.status = parsed.data.status;
    if (parsed.data.status === "active") userUpdates.activated_at = new Date().toISOString();
    if (parsed.data.status === "deactivated") userUpdates.deactivated_at = new Date().toISOString();
  }
  if (parsed.data.division) {
    userUpdates.division = parsed.data.division;
  }

  if (Object.keys(userUpdates).length > 0) {
    const { error: updateErr } = await admin
      .from("users")
      .update(userUpdates)
      .eq("id", parsed.data.id);
    if (updateErr) {
      return NextResponse.json({ error: "Failed to update THRIVE user." }, { status: 500 });
    }
  }

  if (newRoleRow) {
    const { error: delRoleErr } = await admin
      .from("user_roles")
      .delete()
      .eq("user_id", parsed.data.id);
    if (delRoleErr) {
      return NextResponse.json({ error: "Failed to update user role." }, { status: 500 });
    }
    const { error: insRoleErr } = await admin.from("user_roles").insert({
      user_id: parsed.data.id,
      role_id: newRoleRow.id,
      assigned_by: auth.user.id,
    });
    if (insRoleErr) {
      return NextResponse.json({ error: "Failed to assign updated user role." }, { status: 500 });
    }
  }

  const shouldEnableMembership = nextStatus === "active" || nextStatus === "invited";
  const { error: memErr } = await admin
    .schema("shared")
    .from("app_memberships")
    .upsert(
      {
        user_id: parsed.data.id,
        app_code: "thrive",
        is_enabled: shouldEnableMembership,
      },
      { onConflict: "user_id,app_code" }
    );

  if (memErr) {
    return NextResponse.json(
      { error: "Failed to synchronize shared app membership." },
      { status: 500 }
    );
  }

  await recordAuditEvent({
    actorUserId: auth.user.id,
    action: "user_management.update",
    module: "user_management",
    targetType: "user",
    targetId: parsed.data.id,
    status: "allowed",
    metadata: {
      role: parsed.data.role,
      status: parsed.data.status,
      division: parsed.data.division,
    },
  });

  return NextResponse.json({ ok: true, id: parsed.data.id });
}

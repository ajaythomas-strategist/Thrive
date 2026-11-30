import { cache } from "react";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getServerSecretKey, isSupabaseConfigured } from "@/lib/env";
import { E2E_COOKIE_NAME, isE2ETestAuthEnabled, verifyE2ESessionToken } from "@/lib/auth/test-auth";
import { hasPermission } from "@/lib/rbac/matrix";
import type { PermissionAction, ThriveModule, ThriveUserContext } from "@/lib/rbac/types";
import { createServerSupabaseClient, createServiceRoleSupabaseClient } from "@/lib/supabase/server";

export interface AuditEventInput {
  actorUserId: string | null;
  action: string;
  module: string;
  targetType?: string;
  targetId?: string;
  status: "allowed" | "denied" | "error";
  metadata?: Record<string, unknown>;
}

/**
 * Records security and RBAC audit events through a trusted server-side mechanism.
 * Falls back to structured server stderr logging if hosted Supabase is not yet connected.
 */
export async function recordAuditEvent(event: AuditEventInput): Promise<void> {
  if (!isSupabaseConfigured() || !getServerSecretKey()) {
    console.info("[THRIVE_AUDIT]", JSON.stringify({ ...event, timestamp: new Date().toISOString() }));
    return;
  }

  try {
    const admin = createServiceRoleSupabaseClient();
    await admin.rpc("record_audit_event", {
      p_actor_user_id: event.actorUserId,
      p_action: event.action,
      p_module: event.module,
      p_target_type: event.targetType ?? null,
      p_target_id: event.targetId ?? null,
      p_status: event.status,
      p_metadata: event.metadata ?? {},
    });
  } catch (err) {
    console.error("[THRIVE_AUDIT_FALLBACK_ERROR]", err);
  }
}

/**
 * Resolves the authenticated & active THRIVE user from Supabase Auth + thrive.users.
 * Immediately rejects deactivated, suspended, or uninvited users.
 */
export const getActiveThriveUser = cache(async (): Promise<ThriveUserContext | null> => {
  if (isE2ETestAuthEnabled()) {
    const cookieStore = await cookies();
    const token = cookieStore.get(E2E_COOKIE_NAME)?.value;
    const testUser = await verifyE2ESessionToken(token);
    if (testUser) {
      return testUser;
    }
    return null;
  }

  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const [{ data: thriveUser }, { data: roleRows }] = await Promise.all([
    supabase
      .from("users")
      .select("id, email, full_name, status, division, team_id")
      .eq("id", user.id)
      .single(),
    supabase
      .from("user_roles")
      .select("roles(code)")
      .eq("user_id", user.id)
      .limit(1),
  ]);

  if (!thriveUser || thriveUser.status !== "active") {
    return null;
  }

  const firstRole = Array.isArray(roleRows) && roleRows[0]
    ? (roleRows[0] as unknown as { roles: { code: ThriveUserContext["role"] } | null }).roles?.code
    : undefined;

  if (!firstRole) {
    return null;
  }

  return {
    id: thriveUser.id,
    email: thriveUser.email,
    fullName: thriveUser.full_name,
    role: firstRole,
    division: thriveUser.division,
    status: thriveUser.status,
    teamId: thriveUser.team_id,
  };
});

export async function authorizeApiRequest(
  module: ThriveModule,
  action: PermissionAction
): Promise<{ user: ThriveUserContext } | { response: NextResponse }> {
  const user = await getActiveThriveUser();

  if (!user) {
    await recordAuditEvent({
      actorUserId: null,
      action: `${module}.${action}`,
      module,
      status: "denied",
      metadata: { reason: "unauthenticated_or_inactive" },
    });
    return {
      response: NextResponse.json(
        { error: "Authentication required or account inactive." },
        { status: 401 }
      ),
    };
  }

  if (!hasPermission(user, module, action)) {
    await recordAuditEvent({
      actorUserId: user.id,
      action: `${module}.${action}`,
      module,
      status: "denied",
      metadata: { role: user.role, division: user.division },
    });
    return {
      response: NextResponse.json(
        { error: "Forbidden: insufficient permissions." },
        { status: 403 }
      ),
    };
  }

  return { user };
}

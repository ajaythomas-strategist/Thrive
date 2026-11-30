import { redirect } from "next/navigation";
import { AdminUsersClient } from "@/components/admin/AdminUsersClient";
import { AppShell } from "@/components/layout/AppShell";
import { getActiveThriveUser } from "@/lib/auth/session";
import { hasPermission } from "@/lib/rbac/matrix";

export default async function AdminUsersPage() {
  const user = await getActiveThriveUser();
  if (!user) redirect("/login");
  if (!hasPermission(user, "user_management", "view")) redirect("/access-denied");

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">User &amp; Role Administration</h1>
          <p className="mt-1 text-xs text-slate-500">
            Invite-only onboarding • 6-role RBAC assignment • Activate / Deactivate accounts
          </p>
        </div>
        <AdminUsersClient />
      </div>
    </AppShell>
  );
}

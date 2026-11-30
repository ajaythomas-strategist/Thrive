import { redirect } from "next/navigation";
import { DashboardClient } from "@/components/analytics/DashboardClient";
import { AppShell } from "@/components/layout/AppShell";
import { getActiveThriveUser } from "@/lib/auth/session";
import { hasPermission } from "@/lib/rbac/matrix";

export default async function DashboardPage() {
  const user = await getActiveThriveUser();
  if (!user) redirect("/login");
  if (!hasPermission(user, "dashboard", "view")) redirect("/access-denied");

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Welcome back, {user.fullName}</h1>
            <p className="mt-1 text-xs text-slate-500">
              Role: {user.role} • Division: {user.division} • THRIVE Commercial Command Centre
            </p>
          </div>
        </div>
        <DashboardClient />
      </div>
    </AppShell>
  );
}

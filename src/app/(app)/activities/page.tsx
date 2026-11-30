import { redirect } from "next/navigation";
import { ActivitiesClient } from "@/components/activities/ActivitiesClient";
import { AppShell } from "@/components/layout/AppShell";
import { getActiveThriveUser } from "@/lib/auth/session";
import { hasPermission } from "@/lib/rbac/matrix";

export default async function ActivitiesPage() {
  const user = await getActiveThriveUser();
  if (!user) redirect("/login");
  if (!hasPermission(user, "sales_pipeline", "view")) redirect("/access-denied");

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Activities &amp; Follow-up Queue</h1>
            <p className="mt-1 text-xs text-slate-500">
              Dynamic Overdue Detection • Mandatory Completion Outcome • Commercial Activity History
            </p>
          </div>
        </div>
        <ActivitiesClient />
      </div>
    </AppShell>
  );
}

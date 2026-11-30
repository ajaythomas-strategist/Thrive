import { redirect } from "next/navigation";
import { LeadsClient } from "@/components/crm/LeadsClient";
import { AppShell } from "@/components/layout/AppShell";
import { getActiveThriveUser } from "@/lib/auth/session";
import { hasPermission } from "@/lib/rbac/matrix";

export default async function LeadsPage() {
  const user = await getActiveThriveUser();
  if (!user) redirect("/login");
  if (!hasPermission(user, "leads", "view")) redirect("/access-denied");

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">CRM Leads &amp; Unassigned Queue</h1>
            <p className="mt-1 text-xs text-slate-500">
              Immutable Original Lead Source • 7-day Stale Lead indicator • Hot / Warm / Cold temperature
            </p>
          </div>
          <span className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900">
            Stale Threshold: 7 Calendar Days
          </span>
        </div>
        <LeadsClient />
      </div>
    </AppShell>
  );
}

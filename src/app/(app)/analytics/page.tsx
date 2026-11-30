import { redirect } from "next/navigation";
import { AnalyticsClient } from "@/components/analytics/AnalyticsClient";
import { AppShell } from "@/components/layout/AppShell";
import { getActiveThriveUser } from "@/lib/auth/session";
import { hasPermission } from "@/lib/rbac/matrix";

export default async function AnalyticsPage() {
  const user = await getActiveThriveUser();
  if (!user) redirect("/login");
  if (!hasPermission(user, "reports", "view")) redirect("/access-denied");

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Revenue, Pipeline &amp; Funnel Analytics</h1>
          <p className="mt-1 text-xs text-slate-500">
            Executive, Training BD &amp; Project BD dashboards • Financial Year &amp; Division filters
          </p>
        </div>
        <AnalyticsClient />
      </div>
    </AppShell>
  );
}

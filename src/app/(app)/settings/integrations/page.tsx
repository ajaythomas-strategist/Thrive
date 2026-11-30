import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { IntegrationsClient } from "@/components/settings/IntegrationsClient";
import { getActiveThriveUser } from "@/lib/auth/session";
import { hasPermission } from "@/lib/rbac/matrix";

export default async function IntegrationsPage() {
  const user = await getActiveThriveUser();
  if (!user) redirect("/login");
  if (!hasPermission(user, "dashboard", "view")) redirect("/access-denied");

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Integrations, Telegram &amp; Suppression</h1>
          <p className="mt-1 text-xs text-slate-500">
            Gmail/Outlook OAuth status • Telegram notification preferences • Email suppression list
          </p>
        </div>
        <IntegrationsClient />
      </div>
    </AppShell>
  );
}

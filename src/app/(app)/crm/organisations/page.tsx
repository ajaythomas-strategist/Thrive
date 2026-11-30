import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { OrganisationsClient } from "@/components/crm/OrganisationsClient";
import { getActiveThriveUser } from "@/lib/auth/session";
import { hasPermission } from "@/lib/rbac/matrix";

export default async function OrganisationsPage() {
  const user = await getActiveThriveUser();
  if (!user) redirect("/login");
  if (!hasPermission(user, "crm", "view")) redirect("/access-denied");

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Organisations &amp; Institutions</h1>
            <p className="mt-1 text-xs text-slate-500">
              Colleges, Universities, Corporates, Government &amp; Individual Prospects • Exact domain duplicate blocking
            </p>
          </div>
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700">
            Scope: {user.division} (Own Only Default)
          </span>
        </div>
        <OrganisationsClient />
      </div>
    </AppShell>
  );
}

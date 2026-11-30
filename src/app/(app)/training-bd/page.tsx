import { redirect } from "next/navigation";
import { TrainingBdClient } from "@/components/bd/TrainingBdClient";
import { AppShell } from "@/components/layout/AppShell";
import { getActiveThriveUser } from "@/lib/auth/session";
import { hasPermission } from "@/lib/rbac/matrix";

export default async function TrainingBdPage() {
  const user = await getActiveThriveUser();
  if (!user) redirect("/login");
  if (!hasPermission(user, "training_bd", "view")) redirect("/access-denied");

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Training BD Workspace</h1>
            <p className="mt-1 text-xs text-slate-500">
              Training Catalogue • Professional Programmes • Institutional Qualification Gates &amp; Renewals
            </p>
          </div>
          <span className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-900">
            Strictly Isolated: Training BD
          </span>
        </div>
        <TrainingBdClient />
      </div>
    </AppShell>
  );
}

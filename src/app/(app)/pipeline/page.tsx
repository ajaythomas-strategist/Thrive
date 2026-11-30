import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { PipelineClient } from "@/components/sales/PipelineClient";
import { getActiveThriveUser } from "@/lib/auth/session";
import { hasPermission } from "@/lib/rbac/matrix";

export default async function PipelinePage() {
  const user = await getActiveThriveUser();
  if (!user) redirect("/login");
  if (!hasPermission(user, "sales_pipeline", "view")) redirect("/access-denied");

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">9-Stage Sales Pipeline &amp; Proposals</h1>
            <p className="mt-1 text-xs text-slate-500">
              Qualification → Verbal Confirmation → Won / Lost / On Hold • Division-isolated deals &amp; proposal approvals
            </p>
          </div>
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700">
            Division: {user.division}
          </span>
        </div>
        <PipelineClient />
      </div>
    </AppShell>
  );
}

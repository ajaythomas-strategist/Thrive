import { redirect } from "next/navigation";
import { ProjectBdClient } from "@/components/bd/ProjectBdClient";
import { AppShell } from "@/components/layout/AppShell";
import { getActiveThriveUser } from "@/lib/auth/session";
import { hasPermission } from "@/lib/rbac/matrix";

export default async function ProjectBdPage() {
  const user = await getActiveThriveUser();
  if (!user) redirect("/login");
  if (!hasPermission(user, "project_bd", "view")) redirect("/access-denied");

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Project BD Workspace</h1>
            <p className="mt-1 text-xs text-slate-500">
              Project Services Catalogue • Delivery Partners • Technical Feasibility Review
            </p>
          </div>
          <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-900">
            Strictly Isolated: Project BD
          </span>
        </div>
        <ProjectBdClient />
      </div>
    </AppShell>
  );
}

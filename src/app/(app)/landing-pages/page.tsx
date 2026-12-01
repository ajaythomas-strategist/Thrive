import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { LandingBuilderLoader } from "@/components/landing/LandingBuilderLoader";
import { getActiveThriveUser } from "@/lib/auth/session";
import { hasPermission } from "@/lib/rbac/matrix";

export default async function LandingPagesPage() {
  const user = await getActiveThriveUser();
  if (!user) redirect("/login");
  if (!hasPermission(user, "marketing", "view")) redirect("/access-denied");

  return (
    <AppShell user={user}>
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Custom HTML Landing Page Builder</h1>
          <p className="mt-1 text-xs text-slate-500">
            CodeMirror 6 HTML/CSS/JS • Isolated Sandbox Preview • Public publishing requires isolated origin &amp; owner approval
          </p>
        </div>
        <LandingBuilderLoader />
      </div>
    </AppShell>
  );
}

import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { PosterStudioClient } from "@/components/studio/PosterStudioClient";
import { getActiveThriveUser } from "@/lib/auth/session";
import { hasPermission } from "@/lib/rbac/matrix";

export default async function CreativesPage() {
  const user = await getActiveThriveUser();
  if (!user) redirect("/login");
  if (!hasPermission(user, "marketing", "view")) redirect("/access-denied");

  return (
    <AppShell user={user}>
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Poster &amp; Creative Studio</h1>
          <p className="mt-1 text-xs text-slate-500">
            Fabric.js Editable Canvas • 5 MB poster asset cap • PNG &amp; JPG export • Zero paid AI/Canva APIs
          </p>
        </div>
        <PosterStudioClient />
      </div>
    </AppShell>
  );
}

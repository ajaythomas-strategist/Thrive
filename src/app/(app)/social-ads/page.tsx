import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { SocialAdsClient } from "@/components/marketing/SocialAdsClient";
import { getActiveThriveUser } from "@/lib/auth/session";
import { hasPermission } from "@/lib/rbac/matrix";

export default async function SocialAdsPage() {
  const user = await getActiveThriveUser();
  if (!user) redirect("/login");
  if (!hasPermission(user, "marketing", "view")) redirect("/access-denied");

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Social Media &amp; Advertising</h1>
          <p className="mt-1 text-xs text-slate-500">
            Content calendar • Approval workflow • Ad campaign budget &amp; lead performance
          </p>
        </div>
        <SocialAdsClient />
      </div>
    </AppShell>
  );
}

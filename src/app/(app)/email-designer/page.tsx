import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { EmailDesignerClient } from "@/components/marketing/EmailDesignerClient";
import { getActiveThriveUser } from "@/lib/auth/session";
import { hasPermission } from "@/lib/rbac/matrix";

export default async function EmailDesignerPage() {
  const user = await getActiveThriveUser();
  if (!user) redirect("/login");
  if (!hasPermission(user, "marketing", "view")) redirect("/access-denied");

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">MJML Email Designer &amp; Templates</h1>
          <p className="mt-1 text-xs text-slate-500">
            Responsive email templates • Strict HTML sanitisation • Sandboxed live preview
          </p>
        </div>
        <EmailDesignerClient />
      </div>
    </AppShell>
  );
}

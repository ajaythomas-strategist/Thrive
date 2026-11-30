import { redirect } from "next/navigation";
import { InboxClient } from "@/components/inbox/InboxClient";
import { AppShell } from "@/components/layout/AppShell";
import { getActiveThriveUser } from "@/lib/auth/session";
import { hasPermission } from "@/lib/rbac/matrix";

export default async function InboxPage() {
  const user = await getActiveThriveUser();
  if (!user) redirect("/login");
  if (!hasPermission(user, "email_mailbox", "view")) redirect("/access-denied");

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Unified Private Inbox</h1>
          <p className="mt-1 text-xs text-slate-500">
            Strictly owner-only mailbox (DEC-003) • 50 emails/user/day cap • Suppression list guard
          </p>
        </div>
        <InboxClient />
      </div>
    </AppShell>
  );
}

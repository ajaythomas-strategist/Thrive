import { redirect } from "next/navigation";
import { ContactsClient } from "@/components/crm/ContactsClient";
import { AppShell } from "@/components/layout/AppShell";
import { getActiveThriveUser } from "@/lib/auth/session";
import { hasPermission } from "@/lib/rbac/matrix";

export default async function ContactsPage() {
  const user = await getActiveThriveUser();
  if (!user) redirect("/login");
  if (!hasPermission(user, "crm", "view")) redirect("/access-denied");

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Contacts Directory</h1>
            <p className="mt-1 text-xs text-slate-500">
              Email &amp; phone duplicate checks • Linked to Organisations &amp; Departments • WhatsApp Click-to-Chat
            </p>
          </div>
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700">
            Scope: {user.division}
          </span>
        </div>
        <ContactsClient />
      </div>
    </AppShell>
  );
}

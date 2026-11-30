import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApiRequest } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { getMockStore, newUuid } from "@/lib/data/mock-repo";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const sendEmailSchema = z.object({
  toEmail: z.string().trim().email(),
  subject: z.string().trim().min(2).max(200),
  bodyText: z.string().trim().min(2).max(5000),
  contactId: z.string().uuid().optional(),
});

export async function GET() {
  const auth = await authorizeApiRequest("email_mailbox", "view");
  if ("response" in auth) return auth.response;

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    // Strictly owner-only private mailbox visibility (DEC-003)
    const ownMessages = store.inboxMessages.filter((m) => m.owner_id === auth.user.id);
    return NextResponse.json({
      data: ownMessages,
      suppressionList: store.suppressionList,
      repository: "mocked",
    });
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("email_messages")
    .select("id, folder, from_email, to_emails, subject, snippet, sent_at")
    .eq("owner_user_id", auth.user.id)
    .order("sent_at", { ascending: false })
    .limit(50);

  if (error) return NextResponse.json({ error: "Failed to load mailbox." }, { status: 500 });

  const mapped = (data ?? []).map((m: Record<string, unknown>) => ({
    id: String(m.id),
    direction: m.folder === "sent" ? "outbound" : "inbound",
    from_email: String(m.from_email ?? ""),
    to_email: Array.isArray(m.to_emails) ? String(m.to_emails[0] ?? "") : "",
    subject: String(m.subject ?? "(No subject)"),
    body_text: String(m.snippet ?? ""),
    created_at: String(m.sent_at ?? new Date().toISOString()),
  }));

  return NextResponse.json({ data: mapped, suppressionList: [] });
}

export async function POST(request: Request) {
  const auth = await authorizeApiRequest("email_mailbox", "create");
  if ("response" in auth) return auth.response;

  const parsed = sendEmailSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });

  const normalizedTo = parsed.data.toEmail.toLowerCase();

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    if (store.suppressionList.some((s) => s.email === normalizedTo)) {
      return NextResponse.json(
        { error: "Recipient is on the email suppression list and cannot be contacted." },
        { status: 409 }
      );
    }
    const id = newUuid();
    store.inboxMessages.unshift({
      id,
      direction: "outbound",
      from_email: auth.user.email,
      to_email: normalizedTo,
      subject: parsed.data.subject,
      body_text: parsed.data.bodyText,
      contact_id: parsed.data.contactId ?? null,
      owner_id: auth.user.id,
      created_at: new Date().toISOString(),
    });
    return NextResponse.json({ id }, { status: 201 });
  }

  const supabase = await createServerSupabaseClient();
  const { data: suppressed } = await supabase
    .from("email_suppression_list")
    .select("id")
    .eq("email", normalizedTo)
    .limit(1);

  if (suppressed && suppressed.length > 0) {
    return NextResponse.json(
      { error: "Recipient is on the email suppression list and cannot be contacted." },
      { status: 409 }
    );
  }

  const { data: account } = await supabase
    .from("email_accounts")
    .select("id, email_address")
    .eq("owner_user_id", auth.user.id)
    .eq("status", "Connected")
    .limit(1)
    .single();

  if (!account) {
    return NextResponse.json(
      { error: "No connected Gmail/Outlook OAuth account found (OD-06)." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("email_messages")
    .insert({
      account_id: account.id,
      owner_user_id: auth.user.id,
      provider_message_id: `thrive-draft-${Date.now()}`,
      provider_thread_id: `thrive-thread-${Date.now()}`,
      folder: "sent",
      from_email: account.email_address,
      to_emails: [normalizedTo],
      subject: parsed.data.subject,
      snippet: parsed.data.bodyText.slice(0, 300),
      sent_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (error) return NextResponse.json({ error: "Failed to log email." }, { status: 500 });
  return NextResponse.json({ id: data.id }, { status: 201 });
}

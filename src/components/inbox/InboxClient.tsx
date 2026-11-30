"use client";

import React, { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateCards";

interface InboxMessageRow {
  id: string;
  direction: string;
  from_email: string;
  to_email: string;
  subject: string;
  body_text: string;
  created_at: string;
  tracking?: {
    opened_at: string | null;
    open_count: number;
    click_count: number;
    last_opened_at: string | null;
  } | null;
}

export function InboxClient() {
  const [messages, setMessages] = useState<InboxMessageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [toEmail, setToEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [bodyText, setBodyText] = useState("");

  const loadInbox = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/thrive/inbox");
      const json = (await res.json()) as { data?: InboxMessageRow[]; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Failed to load private mailbox.");
        return;
      }
      setMessages(json.data ?? []);
    } catch {
      setError("Network error while loading mailbox.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInbox();
  }, [loadInbox]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const res = await fetch("/api/thrive/inbox", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toEmail, subject, bodyText }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(json.error ?? "Failed to send email.");
      return;
    }
    setToEmail("");
    setSubject("");
    setBodyText("");
    setSuccess("Email queued/logged in your owner-only Unified Inbox.");
    await loadInbox();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSend} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-slate-900">Compose Email (50/day OAuth Guard + Suppression Check)</h2>
        <div className="grid gap-2 md:grid-cols-2">
          <input
            type="email"
            required
            placeholder="Recipient Email"
            value={toEmail}
            onChange={(e) => setToEmail(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            placeholder="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <textarea
          rows={3}
          required
          placeholder="Write your message..."
          value={bodyText}
          onChange={(e) => setBodyText(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <button type="submit" className="w-fit rounded-lg bg-blue-900 px-4 py-2 text-xs font-medium text-white">
          Send Email
        </button>
      </form>

      {success ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-900">
          {success}
        </div>
      ) : null}
      {error ? <ErrorState title="Inbox Error" message={error} /> : null}

      {loading ? (
        <LoadingState label="Loading your private mailbox..." />
      ) : messages.length === 0 ? (
        <EmptyState title="Inbox Empty" description="Compose an email above or connect Gmail/Outlook OAuth." />
      ) : (
        <div className="space-y-2">
          {messages.map((m) => (
            <div key={m.id} className="rounded-2xl border border-slate-200/80 bg-white p-4 text-xs shadow-sm transition hover:border-indigo-200">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-900">{m.subject}</span>
                <div className="flex items-center gap-1.5">
                  {m.direction === "outbound" && m.tracking ? (
                    m.tracking.open_count > 0 ? (
                      <span
                        className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200"
                        title={m.tracking.last_opened_at ? `Last opened ${m.tracking.last_opened_at}` : "Opened"}
                      >
                        ✓ Read · {m.tracking.open_count}×
                      </span>
                    ) : (
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-medium text-amber-700 ring-1 ring-amber-200">
                        Sent · Unopened
                      </span>
                    )
                  ) : null}
                  {m.tracking && m.tracking.click_count > 0 ? (
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-semibold text-indigo-700 ring-1 ring-indigo-200">
                      Clicked · {m.tracking.click_count}×
                    </span>
                  ) : null}
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium uppercase text-slate-600">
                    {m.direction}
                  </span>
                </div>
              </div>
              <p className="mt-1 text-slate-500">
                From: {m.from_email} → To: {m.to_email}
              </p>
              <p className="mt-2 text-slate-700">{m.body_text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

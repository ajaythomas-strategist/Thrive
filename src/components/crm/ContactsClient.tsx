"use client";

import React, { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateCards";
import { buildWhatsAppClickToChatUrl } from "@/lib/comms/whatsapp";

interface ContactRow {
  id: string;
  full_name: string;
  designation: string | null;
  official_email: string | null;
  mobile_number: string | null;
  whatsapp_number: string | null;
  lifecycle_status: string;
}

export function ContactsClient() {
  const [rows, setRows] = useState<ContactRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [designation, setDesignation] = useState("");
  const [officialEmail, setOfficialEmail] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadContacts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: "10",
        ...(q ? { q } : {}),
      });
      const res = await fetch(`/api/thrive/contacts?${params.toString()}`);
      const json = (await res.json()) as { data?: ContactRow[]; meta?: { total: number }; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Failed to load contacts.");
        return;
      }
      setRows(json.data ?? []);
      setTotal(json.meta?.total ?? 0);
    } catch {
      setError("Network error while loading contacts.");
    } finally {
      setLoading(false);
    }
  }, [page, q]);

  useEffect(() => {
    void loadContacts();
  }, [loadContacts]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/thrive/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          designation: designation || undefined,
          officialEmail: officialEmail || undefined,
          mobileNumber: mobileNumber || undefined,
        }),
      });
      const json = (await res.json()) as { error?: string; warning?: { reason?: string } | null };
      if (!res.ok) {
        setError(json.error ?? "Failed to create contact.");
        return;
      }
      setFullName("");
      setDesignation("");
      setOfficialEmail("");
      setMobileNumber("");
      setSuccess(
        json.warning?.reason
          ? `Contact created (Duplicate warning: ${json.warning.reason}).`
          : "Contact created successfully."
      );
      await loadContacts();
    } catch {
      setError("Network error while creating contact.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleCreate} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-5">
        <input
          type="text"
          required
          placeholder="Full Name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <input
          type="text"
          placeholder="Designation"
          value={designation}
          onChange={(e) => setDesignation(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <input
          type="email"
          placeholder="Official Email"
          value={officialEmail}
          onChange={(e) => setOfficialEmail(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <input
          type="text"
          placeholder="Mobile / WhatsApp (+91...)"
          value={mobileNumber}
          onChange={(e) => setMobileNumber(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-blue-900 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {submitting ? "Saving..." : "+ Add Contact"}
        </button>
      </form>

      <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3">
        <input
          type="search"
          placeholder="Search contacts by name or email..."
          value={q}
          onChange={(e) => {
            setPage(1);
            setQ(e.target.value);
          }}
          className="w-full max-w-md rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
        />
        <span className="text-xs text-slate-500">Total: {total}</span>
      </div>

      {success ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-900">
          {success}
        </div>
      ) : null}
      {error ? <ErrorState title="Contact Error" message={error} /> : null}

      {loading ? (
        <LoadingState label="Loading contacts..." />
      ) : rows.length === 0 ? (
        <EmptyState title="No Contacts Found" description="Add a contact above or adjust your search." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-2.5">Name</th>
                <th className="px-4 py-2.5">Designation</th>
                <th className="px-4 py-2.5">Email</th>
                <th className="px-4 py-2.5">Mobile</th>
                <th className="px-4 py-2.5">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((c) => {
                const waResult = c.whatsapp_number
                  ? buildWhatsAppClickToChatUrl(c.whatsapp_number, `Hello ${c.full_name}, connecting from KVJ Analytics.`)
                  : null;
                return (
                  <tr key={c.id}>
                    <td className="px-4 py-2.5 font-medium text-slate-900">{c.full_name}</td>
                    <td className="px-4 py-2.5 text-slate-600">{c.designation ?? "—"}</td>
                    <td className="px-4 py-2.5 text-slate-600">{c.official_email ?? "—"}</td>
                    <td className="px-4 py-2.5 text-slate-600">{c.mobile_number ?? "—"}</td>
                    <td className="px-4 py-2.5">
                      {waResult ? (
                        <a
                          href={waResult.url}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800 hover:bg-emerald-100"
                        >
                          WhatsApp Chat
                        </a>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

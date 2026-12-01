"use client";

import React, { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateCards";
import { buildWhatsAppClickToChatUrl } from "@/lib/comms/whatsapp";
import { useDebouncedValue } from "@/lib/hooks/useDebouncedValue";

interface ContactRow {
  id: string;
  full_name: string;
  designation: string | null;
  official_email: string | null;
  mobile_number: string | null;
  whatsapp_number: string | null;
  lifecycle_status: string;
  organisation_id: string | null;
  organisation_name: string | null;
  organisation_type: string | null;
  city: string | null;
  state: string | null;
}

interface OrgOption {
  id: string;
  name: string;
  city: string | null;
  state: string | null;
}

export function ContactsClient() {
  const [rows, setRows] = useState<ContactRow[]>([]);
  const [orgs, setOrgs] = useState<OrgOption[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const debouncedQ = useDebouncedValue(q, 250);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [designation, setDesignation] = useState("");
  const [officialEmail, setOfficialEmail] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [organisationName, setOrganisationName] = useState("");
  const [orgType, setOrgType] = useState("College");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const orgsRes = await fetch("/api/thrive/organisations?pageSize=50");
        if (orgsRes.ok) {
          const orgsJson = (await orgsRes.json()) as { data?: OrgOption[] };
          setOrgs(orgsJson.data ?? []);
        }
      } catch {
        // Non-blocking autocomplete load
      }
    })();
  }, []);

  const loadContacts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: "10",
        ...(debouncedQ ? { q: debouncedQ } : {}),
      });
      const contactsRes = await fetch(`/api/thrive/contacts?${params.toString()}`);
      const json = (await contactsRes.json()) as {
        data?: ContactRow[];
        meta?: { total: number };
        error?: string;
      };
      if (!contactsRes.ok) {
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
  }, [page, debouncedQ]);

  useEffect(() => {
    void loadContacts();
  }, [loadContacts]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const matchedOrg = orgs.find(
        (o) => o.name.toLowerCase() === organisationName.trim().toLowerCase()
      );
      const res = await fetch("/api/thrive/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          designation: designation || undefined,
          officialEmail: officialEmail || undefined,
          mobileNumber: mobileNumber || undefined,
          organisationId: matchedOrg?.id,
          organisationName: !matchedOrg && organisationName.trim() ? organisationName.trim() : undefined,
          orgType: organisationName.trim() ? orgType : undefined,
          city: city.trim() || undefined,
          state: stateName.trim() || undefined,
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
      setOrganisationName("");
      setCity("");
      setStateName("");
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
      <form onSubmit={handleCreate} className="grid gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm md:grid-cols-4">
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
        <input
          type="text"
          list="thrive-org-suggestions"
          placeholder="College / Organisation Name"
          value={organisationName}
          onChange={(e) => setOrganisationName(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <datalist id="thrive-org-suggestions">
          {orgs.map((o) => (
            <option key={o.id} value={o.name} />
          ))}
        </datalist>
        <select
          value={orgType}
          onChange={(e) => setOrgType(e.target.value)}
          aria-label="Organisation Type"
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        >
          <option value="College">College</option>
          <option value="University">University</option>
          <option value="Educational Institution">Educational Institution</option>
          <option value="Corporate Company">Corporate Company</option>
          <option value="Other">Other</option>
        </select>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            placeholder="Location / City"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="State"
            value={stateName}
            onChange={(e) => setStateName(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:from-indigo-700 hover:to-blue-700 disabled:opacity-50"
        >
          {submitting ? "Saving..." : "+ Add Contact"}
        </button>
      </form>

      <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm">
        <input
          type="search"
          placeholder="Search contacts by name, email, college or city..."
          value={q}
          onChange={(e) => {
            setPage(1);
            setQ(e.target.value);
          }}
          className="w-full max-w-md rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
        />
        <span className="text-xs font-medium text-slate-500">Total: {total}</span>
      </div>

      {success ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-900">
          {success}
        </div>
      ) : null}
      {error ? <ErrorState title="Contact Error" message={error} /> : null}

      {loading ? (
        <LoadingState label="Loading contacts..." />
      ) : rows.length === 0 ? (
        <EmptyState title="No Contacts Found" description="Add a contact above or adjust your search." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-slate-600">
              <tr>
                <th className="px-4 py-2.5">Name</th>
                <th className="px-4 py-2.5">College / Organisation</th>
                <th className="px-4 py-2.5">Location</th>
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
                const locationText = [c.city, c.state].filter(Boolean).join(", ");
                return (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 font-medium text-slate-900">{c.full_name}</td>
                    <td className="px-4 py-2.5 text-slate-700">
                      {c.organisation_name ? (
                        <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-800">
                          {c.organisation_name}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">{locationText || "—"}</td>
                    <td className="px-4 py-2.5 text-slate-600">{c.designation ?? "—"}</td>
                    <td className="px-4 py-2.5 text-slate-600">{c.official_email ?? "—"}</td>
                    <td className="px-4 py-2.5 text-slate-600">{c.mobile_number ?? "—"}</td>
                    <td className="px-4 py-2.5">
                      {waResult ? (
                        <a
                          href={waResult.url}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800 hover:bg-emerald-100"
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

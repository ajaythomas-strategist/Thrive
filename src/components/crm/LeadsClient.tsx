"use client";

import React, { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateCards";

interface LeadRow {
  id: string;
  title: string;
  business_division: string;
  status: string;
  temperature: string;
  estimated_deal_value: number | null;
  owner_id: string | null;
  original_lead_source_id?: string;
  needs_master_linking: boolean;
  isStale: boolean;
}

interface LeadSourceOption {
  id: string;
  name: string;
}

interface UserOption {
  id: string;
  fullName: string;
  role: string;
}

const DEFAULT_SOURCE_ID = "44444444-4444-4444-8444-444444444401";

export function LeadsClient() {
  const [rows, setRows] = useState<LeadRow[]>([]);
  const [sources, setSources] = useState<LeadSourceOption[]>([]);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [intakeEmail, setIntakeEmail] = useState("");
  const [businessDivision, setBusinessDivision] = useState<"Training BD" | "Project BD" | "Unassigned">("Training BD");
  const [temperature, setTemperature] = useState<"Hot" | "Warm" | "Cold">("Warm");
  const [serviceInterest, setServiceInterest] = useState("Data Analytics");
  const [sourceId, setSourceId] = useState(DEFAULT_SOURCE_ID);
  const [submitting, setSubmitting] = useState(false);

  const loadLeads = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        ...(q ? { q } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
      });
      const res = await fetch(`/api/thrive/leads?${params.toString()}`);
      const json = (await res.json()) as {
        data?: LeadRow[];
        leadSources?: LeadSourceOption[];
        assignableUsers?: UserOption[];
        error?: string;
      };
      if (!res.ok) {
        setError(json.error ?? "Failed to load leads.");
        return;
      }
      setRows(json.data ?? []);
      if (json.leadSources?.length) {
        setSources(json.leadSources);
        setSourceId(json.leadSources[0].id);
      }
      if (json.assignableUsers?.length) setUsers(json.assignableUsers);
    } catch {
      setError("Network error while loading leads.");
    } finally {
      setLoading(false);
    }
  }, [q, statusFilter]);

  useEffect(() => {
    void loadLeads();
  }, [loadLeads]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/thrive/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          intakeEmail: intakeEmail || undefined,
          originalLeadSourceId: sourceId,
          businessDivision,
          serviceInterest: [serviceInterest],
          temperature,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Failed to create lead.");
        return;
      }
      setTitle("");
      setIntakeEmail("");
      setSuccess("Lead created with immutable Original Lead Source attribution.");
      await loadLeads();
    } catch {
      setError("Network error while creating lead.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpdateLead(id: string, patch: { status?: string; ownerId?: string }) {
    setError(null);
    setSuccess(null);
    const res = await fetch("/api/thrive/leads", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(json.error ?? "Failed to update lead.");
      return;
    }
    setSuccess("Lead updated.");
    await loadLeads();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleCreate} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-6">
        <input
          type="text"
          required
          placeholder="Lead Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs md:col-span-2"
        />
        <input
          type="email"
          required
          placeholder="Intake Email"
          value={intakeEmail}
          onChange={(e) => setIntakeEmail(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <select
          aria-label="Business Division"
          value={businessDivision}
          onChange={(e) => setBusinessDivision(e.target.value as "Training BD" | "Project BD" | "Unassigned")}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        >
          <option value="Training BD">Training BD</option>
          <option value="Project BD">Project BD</option>
          <option value="Unassigned">Unassigned</option>
        </select>
        <select
          aria-label="Temperature"
          value={temperature}
          onChange={(e) => setTemperature(e.target.value as "Hot" | "Warm" | "Cold")}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        >
          <option value="Hot">Hot</option>
          <option value="Warm">Warm</option>
          <option value="Cold">Cold</option>
        </select>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-blue-900 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {submitting ? "Saving..." : "+ Create Lead"}
        </button>
        <div className="flex items-center gap-2 md:col-span-3">
          <label className="text-[11px] font-medium text-slate-600">Service Interest:</label>
          <input
            type="text"
            value={serviceInterest}
            onChange={(e) => setServiceInterest(e.target.value)}
            className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
          />
        </div>
        <div className="flex items-center gap-2 md:col-span-3">
          <label className="text-[11px] font-medium text-slate-600">Lead Source:</label>
          <select
            aria-label="Original Lead Source"
            value={sourceId}
            onChange={(e) => setSourceId(e.target.value)}
            className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
          >
            {sources.length > 0 ? (
              sources.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))
            ) : (
              <option value={DEFAULT_SOURCE_ID}>Inbound Website Form</option>
            )}
          </select>
        </div>
      </form>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
        <input
          type="search"
          placeholder="Search leads..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="min-w-56 flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
        />
        <select
          aria-label="Filter by Status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
        >
          <option value="">All Statuses</option>
          <option value="New">New</option>
          <option value="Assigned">Assigned</option>
          <option value="Contacted">Contacted</option>
          <option value="Qualified">Qualified</option>
          <option value="Converted">Converted</option>
          <option value="Disqualified">Disqualified</option>
        </select>
      </div>

      {success ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-900">
          {success}
        </div>
      ) : null}
      {error ? <ErrorState title="Lead Error" message={error} /> : null}

      {loading ? (
        <LoadingState label="Loading leads..." />
      ) : rows.length === 0 ? (
        <EmptyState title="No Leads Found" description="Create a lead above or adjust your filter." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-2.5">Title</th>
                <th className="px-4 py-2.5">Division</th>
                <th className="px-4 py-2.5">Temp</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Owner</th>
                <th className="px-4 py-2.5">Flags</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-2.5 font-medium text-slate-900">{l.title}</td>
                  <td className="px-4 py-2.5 text-slate-600">{l.business_division}</td>
                  <td className="px-4 py-2.5 text-slate-600">{l.temperature}</td>
                  <td className="px-4 py-2.5">
                    <select
                      aria-label={`Status for ${l.title}`}
                      value={l.status}
                      onChange={(e) => void handleUpdateLead(l.id, { status: e.target.value })}
                      className="rounded border border-slate-300 px-2 py-1 text-xs"
                    >
                      <option value="New">New</option>
                      <option value="Assigned">Assigned</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Qualified">Qualified</option>
                      <option value="Converted">Converted</option>
                      <option value="Disqualified">Disqualified</option>
                    </select>
                  </td>
                  <td className="px-4 py-2.5">
                    {users.length > 0 ? (
                      <select
                        aria-label={`Assign owner for ${l.title}`}
                        value={l.owner_id ?? ""}
                        onChange={(e) => void handleUpdateLead(l.id, { ownerId: e.target.value })}
                        className="rounded border border-slate-300 px-2 py-1 text-xs"
                      >
                        {users.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.fullName}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-slate-500">{l.owner_id ?? "Unassigned"}</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 space-x-1">
                    {l.isStale ? (
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-800">
                        Stale
                      </span>
                    ) : null}
                    {l.needs_master_linking ? (
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] text-slate-700">
                        Needs Linking
                      </span>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

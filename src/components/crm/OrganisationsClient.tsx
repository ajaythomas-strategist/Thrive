"use client";

import React, { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateCards";

interface OrgRow {
  id: string;
  name: string;
  org_type: string;
  city: string | null;
  website?: string | null;
  lifecycle_status: string;
}

interface DeptRow {
  id: string;
  organisation_id: string;
  name: string;
  notes?: string | null;
  head_name?: string | null;
}

export function OrganisationsClient() {
  const [rows, setRows] = useState<OrgRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [orgTypeFilter, setOrgTypeFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [orgType, setOrgType] = useState("Corporate Company");
  const [website, setWebsite] = useState("");
  const [city, setCity] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [selectedOrg, setSelectedOrg] = useState<OrgRow | null>(null);
  const [editCity, setEditCity] = useState("");
  const [departments, setDepartments] = useState<DeptRow[]>([]);
  const [deptName, setDeptName] = useState("");
  const [deptHead, setDeptHead] = useState("");

  const loadOrgs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: "10",
        ...(q ? { q } : {}),
        ...(orgTypeFilter ? { orgType: orgTypeFilter } : {}),
      });
      const res = await fetch(`/api/thrive/organisations?${params.toString()}`);
      const json = (await res.json()) as {
        data?: OrgRow[];
        meta?: { total: number };
        error?: string;
      };
      if (!res.ok) {
        setError(json.error ?? "Failed to load organisations.");
        return;
      }
      setRows(json.data ?? []);
      setTotal(json.meta?.total ?? 0);
    } catch {
      setError("Network error while loading organisations.");
    } finally {
      setLoading(false);
    }
  }, [page, q, orgTypeFilter]);

  useEffect(() => {
    void loadOrgs();
  }, [loadOrgs]);

  async function loadDepartments(orgId: string) {
    const res = await fetch(`/api/thrive/departments?organisationId=${encodeURIComponent(orgId)}`);
    if (res.ok) {
      const json = (await res.json()) as { data?: DeptRow[] };
      setDepartments(json.data ?? []);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch("/api/thrive/organisations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, orgType, website, city }),
      });
      const json = (await res.json()) as { error?: string; warning?: { reason?: string } | null };
      if (!res.ok) {
        setError(json.error ?? "Failed to create organisation.");
        return;
      }
      setName("");
      setWebsite("");
      setCity("");
      setSuccess(
        json.warning?.reason
          ? `Organisation created (Warning: ${json.warning.reason}).`
          : "Organisation created successfully."
      );
      await loadOrgs();
    } catch {
      setError("Network error while creating organisation.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOrg) return;
    setError(null);
    setSuccess(null);
    const res = await fetch("/api/thrive/organisations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: selectedOrg.id, city: editCity }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(json.error ?? "Failed to update organisation.");
      return;
    }
    setSuccess("Organisation updated.");
    setSelectedOrg({ ...selectedOrg, city: editCity });
    await loadOrgs();
  }

  async function handleCreateDept(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOrg) return;
    const res = await fetch("/api/thrive/departments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        organisationId: selectedOrg.id,
        name: deptName,
        notes: deptHead || undefined,
      }),
    });
    if (res.ok) {
      setDeptName("");
      setDeptHead("");
      setSuccess("Department added.");
      await loadDepartments(selectedOrg.id);
    } else {
      const json = (await res.json()) as { error?: string };
      setError(json.error ?? "Failed to add department.");
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleCreate} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-5">
        <input
          type="text"
          required
          placeholder="Organisation Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <select
          aria-label="Organisation Type"
          value={orgType}
          onChange={(e) => setOrgType(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        >
          <option value="Corporate Company">Corporate Company</option>
          <option value="College">College</option>
          <option value="University">University</option>
          <option value="Educational Institution">Educational Institution</option>
          <option value="Government Organisation">Government Organisation</option>
        </select>
        <input
          type="text"
          placeholder="Website (optional)"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <input
          type="text"
          placeholder="City (optional)"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-blue-900 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {submitting ? "Saving..." : "+ Add Organisation"}
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
        <input
          type="search"
          placeholder="Search organisations or city..."
          value={q}
          onChange={(e) => {
            setPage(1);
            setQ(e.target.value);
          }}
          className="min-w-56 flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
        />
        <select
          aria-label="Filter by Organisation Type"
          value={orgTypeFilter}
          onChange={(e) => {
            setPage(1);
            setOrgTypeFilter(e.target.value);
          }}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
        >
          <option value="">All Types</option>
          <option value="Corporate Company">Corporate Company</option>
          <option value="College">College</option>
          <option value="University">University</option>
          <option value="Educational Institution">Educational Institution</option>
          <option value="Government Organisation">Government Organisation</option>
        </select>
        <span className="text-xs text-slate-500">Total: {total}</span>
      </div>

      {success ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-900">
          {success}
        </div>
      ) : null}
      {error ? <ErrorState title="Organisation Error" message={error} /> : null}

      {loading ? (
        <LoadingState label="Loading organisations..." />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No Organisations Found"
          description="Create an organisation above or adjust your search filters."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-2.5">Name</th>
                <th className="px-4 py-2.5">Type</th>
                <th className="px-4 py-2.5">City</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-2.5 font-medium text-slate-900">{r.name}</td>
                  <td className="px-4 py-2.5 text-slate-600">{r.org_type}</td>
                  <td className="px-4 py-2.5 text-slate-600">{r.city ?? "—"}</td>
                  <td className="px-4 py-2.5 text-slate-600">{r.lifecycle_status}</td>
                  <td className="px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedOrg(r);
                        setEditCity(r.city ?? "");
                        void loadDepartments(r.id);
                      }}
                      className="rounded border border-slate-300 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Manage &amp; Departments
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-2 text-xs text-slate-600">
            <span>Page {page}</span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded border border-slate-300 px-2.5 py-1 disabled:opacity-40"
              >
                Prev
              </button>
              <button
                type="button"
                disabled={page * 10 >= total}
                onClick={() => setPage((p) => p + 1)}
                className="rounded border border-slate-300 px-2.5 py-1 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedOrg ? (
        <div className="grid gap-4 rounded-xl border border-blue-200 bg-white p-4 md:grid-cols-2">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Edit: {selectedOrg.name}</h3>
              <button
                type="button"
                onClick={() => setSelectedOrg(null)}
                className="text-xs text-slate-500 hover:text-slate-800"
              >
                Close
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="flex gap-2">
              <input
                type="text"
                placeholder="City"
                value={editCity}
                onChange={(e) => setEditCity(e.target.value)}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              />
              <button
                type="submit"
                className="rounded-lg bg-blue-900 px-3 py-1.5 text-xs font-medium text-white"
              >
                Save City
              </button>
            </form>
          </div>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-900">
              Departments ({departments.length})
            </h3>
            <form onSubmit={handleCreateDept} className="mb-2 flex gap-2">
              <input
                type="text"
                required
                placeholder="Department Name"
                value={deptName}
                onChange={(e) => setDeptName(e.target.value)}
                className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                placeholder="Head Name"
                value={deptHead}
                onChange={(e) => setDeptHead(e.target.value)}
                className="w-32 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white"
              >
                + Dept
              </button>
            </form>
            <ul className="space-y-1 text-xs text-slate-600">
              {departments.map((d) => (
                <li key={d.id} className="rounded bg-slate-50 px-2.5 py-1">
                  <span className="font-medium text-slate-800">{d.name}</span>
                  {d.head_name ? ` — ${d.head_name}` : ""}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import React, { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateCards";

interface CampaignRow {
  id: string;
  campaign_code: string;
  name: string;
  objective: string;
  business_division: string;
  status: string;
  planned_budget: number;
  start_date: string;
}

export function CampaignsClient() {
  const [rows, setRows] = useState<CampaignRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [objective, setObjective] = useState("");
  const [division, setDivision] = useState<"Training BD" | "Project BD" | "Cross-Division">("Training BD");
  const [budget, setBudget] = useState("0");
  const [startDate, setStartDate] = useState("2026-12-01");

  const loadCampaigns = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/thrive/campaigns");
      const json = (await res.json()) as { data?: CampaignRow[]; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Failed to load campaigns.");
        return;
      }
      setRows(json.data ?? []);
    } catch {
      setError("Network error while loading campaigns.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCampaigns();
  }, [loadCampaigns]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const res = await fetch("/api/thrive/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        objective,
        businessDivision: division,
        plannedBudget: Number(budget) || 0,
        startDate,
      }),
    });
    const json = (await res.json()) as { error?: string; requiresApproval?: boolean };
    if (!res.ok) {
      setError(json.error ?? "Failed to create campaign.");
      return;
    }
    setName("");
    setObjective("");
    setSuccess(
      json.requiresApproval
        ? "Campaign created as Planned (Budget > ₹0 requires CEO/Admin approval)."
        : "Campaign created and Active."
    );
    await loadCampaigns();
  }

  async function handleStatusChange(id: string, status: string) {
    setError(null);
    setSuccess(null);
    const res = await fetch("/api/thrive/campaigns", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(json.error ?? "Failed to update campaign status.");
      return;
    }
    setSuccess(`Campaign marked ${status}.`);
    await loadCampaigns();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleCreate} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-6">
        <input
          type="text"
          required
          placeholder="Campaign Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs md:col-span-2"
        />
        <input
          type="text"
          required
          placeholder="Objective"
          value={objective}
          onChange={(e) => setObjective(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <select
          aria-label="Division"
          value={division}
          onChange={(e) => setDivision(e.target.value as "Training BD" | "Project BD" | "Cross-Division")}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        >
          <option value="Training BD">Training BD</option>
          <option value="Project BD">Project BD</option>
          <option value="Cross-Division">Cross-Division</option>
        </select>
        <input
          type="number"
          min={0}
          placeholder="Budget (₹)"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <button type="submit" className="rounded-lg bg-blue-900 px-4 py-2 text-xs font-medium text-white">
          + Create Campaign
        </button>
        <div className="flex items-center gap-2 md:col-span-2">
          <label className="text-[11px] text-slate-600">Start Date:</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
          />
        </div>
      </form>

      {success ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-900">
          {success}
        </div>
      ) : null}
      {error ? <ErrorState title="Campaign Error" message={error} /> : null}

      {loading ? (
        <LoadingState label="Loading campaigns..." />
      ) : rows.length === 0 ? (
        <EmptyState title="No Campaigns" description="Create a marketing campaign above." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-2.5">Code</th>
                <th className="px-4 py-2.5">Name</th>
                <th className="px-4 py-2.5">Division</th>
                <th className="px-4 py-2.5">Budget</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500">{c.campaign_code}</td>
                  <td className="px-4 py-2.5 font-medium text-slate-900">{c.name}</td>
                  <td className="px-4 py-2.5 text-slate-600">{c.business_division}</td>
                  <td className="px-4 py-2.5 text-slate-600">₹{c.planned_budget.toLocaleString()}</td>
                  <td className="px-4 py-2.5 font-medium text-blue-900">{c.status}</td>
                  <td className="px-4 py-2.5 space-x-1.5">
                    {c.status === "Planned" ? (
                      <button
                        type="button"
                        onClick={() => void handleStatusChange(c.id, "Approved")}
                        className="rounded border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] text-emerald-800"
                      >
                        Approve Budget
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => void handleStatusChange(c.id, c.status === "Active" ? "Paused" : "Active")}
                      className="rounded border border-slate-300 px-2.5 py-1 text-[11px]"
                    >
                      {c.status === "Active" ? "Pause" : "Activate"}
                    </button>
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

"use client";

import React, { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateCards";

interface ProgrammeRow {
  id: string;
  programme_code: string;
  name: string;
  category: string;
  subject_area: string;
  delivery_mode: string;
  indicative_price: number;
}

interface TrainingOppRow {
  id: string;
  name: string;
  stage: string;
  estimated_deal_value: number | null;
  institutional_gate_passed?: boolean;
}

export function TrainingBdClient() {
  const [programmes, setProgrammes] = useState<ProgrammeRow[]>([]);
  const [opps, setOpps] = useState<TrainingOppRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Professional Programme");
  const [subjectArea, setSubjectArea] = useState("Data Analytics");
  const [price, setPrice] = useState("150000");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/thrive/training-bd");
      const json = (await res.json()) as { data?: ProgrammeRow[]; opportunities?: TrainingOppRow[]; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Failed to load Training BD.");
        return;
      }
      setProgrammes(json.data ?? []);
      setOpps(json.opportunities ?? []);
    } catch {
      setError("Network error while loading Training BD.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleAddProgramme(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const res = await fetch("/api/thrive/training-bd", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        programmeCode: code,
        name,
        category,
        subjectArea,
        deliveryMode: "Hybrid",
        indicativePrice: Number(price) || 0,
      }),
    });
    if (!res.ok) {
      const json = (await res.json()) as { error?: string };
      setError(json.error ?? "Failed to add programme.");
      return;
    }
    setCode("");
    setName("");
    setSuccess("Training programme added to catalogue.");
    await loadData();
  }

  async function handleToggleGate(opp: TrainingOppRow) {
    const res = await fetch("/api/thrive/opportunities", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: opp.id,
        institutionalGatePassed: !opp.institutional_gate_passed,
      }),
    });
    if (res.ok) {
      setSuccess("Institutional qualification gate updated.");
      await loadData();
    }
  }

  async function handleCreateRenewal(opp: TrainingOppRow) {
    const res = await fetch("/api/thrive/opportunities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: `${opp.name} (Renewal)`,
        parentOpportunityId: opp.id,
        businessDivision: "Training BD",
        estimatedDealValue: opp.estimated_deal_value ?? 0,
      }),
    });
    if (res.ok) {
      setSuccess("Renewal opportunity created.");
      await loadData();
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleAddProgramme} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-5">
        <input
          type="text"
          required
          placeholder="Code (e.g. TRN-AI-301)"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <input
          type="text"
          required
          placeholder="Programme Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <input
          type="text"
          required
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <input
          type="text"
          required
          placeholder="Subject Area"
          value={subjectArea}
          onChange={(e) => setSubjectArea(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <div className="flex gap-2">
          <input
            type="number"
            min={0}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-28 rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
          />
          <button type="submit" className="flex-1 rounded-lg bg-blue-900 px-3 py-2 text-xs font-medium text-white">
            + Add
          </button>
        </div>
      </form>

      {success ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-900">
          {success}
        </div>
      ) : null}
      {error ? <ErrorState title="Training BD Error" message={error} /> : null}

      {loading ? (
        <LoadingState label="Loading Training BD workspace..." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">
              Training Catalogue &amp; Professional Programmes ({programmes.length})
            </h2>
            {programmes.length === 0 ? (
              <EmptyState title="No Programmes" description="Add a training programme above." />
            ) : (
              <ul className="space-y-2 text-xs">
                {programmes.map((p) => (
                  <li key={p.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-2.5">
                    <div>
                      <p className="font-medium text-slate-900">{p.name}</p>
                      <p className="text-slate-500">
                        {p.programme_code} • {p.category} • {p.delivery_mode}
                      </p>
                    </div>
                    <span className="font-semibold text-slate-800">₹{p.indicative_price.toLocaleString()}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">
              Training Opportunities &amp; Qualification Gates ({opps.length})
            </h2>
            {opps.length === 0 ? (
              <EmptyState title="No Training Opportunities" description="Create Training BD opportunities in Pipeline." />
            ) : (
              <ul className="space-y-2 text-xs">
                {opps.map((o) => (
                  <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 p-2.5">
                    <div>
                      <p className="font-medium text-slate-900">{o.name}</p>
                      <p className="text-slate-500">Stage: {o.stage}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleToggleGate(o)}
                        className={`rounded px-2.5 py-1 text-[11px] font-medium ${
                          o.institutional_gate_passed
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {o.institutional_gate_passed ? "Gate Passed" : "Gate Pending"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCreateRenewal(o)}
                        className="rounded border border-slate-300 px-2.5 py-1 text-[11px]"
                      >
                        + Renewal
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

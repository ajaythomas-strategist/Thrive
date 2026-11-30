"use client";

import React, { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateCards";
import { OPPORTUNITY_STAGES, type OpportunityStage } from "@/lib/sales/pipeline";

interface OppRow {
  id: string;
  name: string;
  business_division: "Training BD" | "Project BD";
  stage: OpportunityStage;
  probability_pct: number;
  estimated_deal_value: number | null;
  final_deal_value: number | null;
  actual_close_date: string | null;
  requirements_summary?: string | null;
}

interface ProposalRow {
  id: string;
  opportunity_id: string;
  proposal_number: string;
  status: string;
  commercial_value?: number;
  discount_pct?: number;
  version?: number;
}

interface LostReason {
  id: string;
  label: string;
}

export function PipelineClient() {
  const [opps, setOpps] = useState<OppRow[]>([]);
  const [proposals, setProposals] = useState<ProposalRow[]>([]);
  const [lostReasons, setLostReasons] = useState<LostReason[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [division, setDivision] = useState<"Training BD" | "Project BD">("Training BD");
  const [estimatedValue, setEstimatedValue] = useState("250000");

  const [selectedOpp, setSelectedOpp] = useState<OppRow | null>(null);
  const [targetStage, setTargetStage] = useState<OpportunityStage>("Qualification");
  const [finalDealValue, setFinalDealValue] = useState("");
  const [actualCloseDate, setActualCloseDate] = useState("");
  const [lostReasonId, setLostReasonId] = useState("");
  const [requirements, setRequirements] = useState("");

  const [propValue, setPropValue] = useState("250000");
  const [propDiscount, setPropDiscount] = useState("5");
  const [propScope, setPropScope] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [oppRes, propRes] = await Promise.all([
        fetch("/api/thrive/opportunities"),
        fetch("/api/thrive/proposals"),
      ]);
      const oppJson = (await oppRes.json()) as {
        data?: OppRow[];
        lostReasons?: LostReason[];
        error?: string;
      };
      const propJson = (await propRes.json()) as { data?: ProposalRow[] };
      if (!oppRes.ok) {
        setError(oppJson.error ?? "Failed to load pipeline.");
        return;
      }
      setOpps(oppJson.data ?? []);
      setLostReasons(oppJson.lostReasons ?? []);
      setProposals(propJson.data ?? []);
    } catch {
      setError("Network error while loading pipeline.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleCreateOpp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const res = await fetch("/api/thrive/opportunities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        businessDivision: division,
        estimatedDealValue: Number(estimatedValue) || 0,
      }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(json.error ?? "Failed to create opportunity.");
      return;
    }
    setName("");
    setSuccess("Opportunity created.");
    await loadData();
  }

  async function handleUpdateOpp(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOpp) return;
    setError(null);
    setSuccess(null);
    const res = await fetch("/api/thrive/opportunities", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: selectedOpp.id,
        stage: targetStage,
        finalDealValue: finalDealValue ? Number(finalDealValue) : null,
        actualCloseDate: actualCloseDate || null,
        lostReasonId: lostReasonId || null,
        requirementsSummary: requirements,
      }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(json.error ?? "Failed to update stage.");
      return;
    }
    setSuccess(`Opportunity updated to ${targetStage}.`);
    await loadData();
  }

  async function handleCreateProposal(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOpp) return;
    setError(null);
    setSuccess(null);
    const res = await fetch("/api/thrive/proposals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        opportunityId: selectedOpp.id,
        commercialValue: Number(propValue) || 0,
        discountPct: Number(propDiscount) || 0,
        scopeSummary: propScope,
      }),
    });
    const json = (await res.json()) as { error?: string; proposalNumber?: string; requiresApproval?: boolean };
    if (!res.ok) {
      setError(json.error ?? "Failed to create proposal.");
      return;
    }
    setPropScope("");
    setSuccess(
      `Proposal ${json.proposalNumber ?? ""} created${json.requiresApproval ? " (Requires Commercial Approval)" : ""}.`
    );
    await loadData();
  }

  async function handleProposalAction(id: string, action: "submit" | "approve" | "reject" | "new_version") {
    setError(null);
    setSuccess(null);
    const res = await fetch("/api/thrive/proposals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    const json = (await res.json()) as { error?: string; status?: string };
    if (!res.ok) {
      setError(json.error ?? "Proposal action failed.");
      return;
    }
    setSuccess(`Proposal updated (${json.status ?? action}).`);
    await loadData();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleCreateOpp} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-4">
        <input
          type="text"
          required
          placeholder="Opportunity Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <select
          aria-label="Division"
          value={division}
          onChange={(e) => setDivision(e.target.value as "Training BD" | "Project BD")}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        >
          <option value="Training BD">Training BD</option>
          <option value="Project BD">Project BD</option>
        </select>
        <input
          type="number"
          min={0}
          placeholder="Estimated Value (₹)"
          value={estimatedValue}
          onChange={(e) => setEstimatedValue(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <button type="submit" className="rounded-lg bg-blue-900 px-4 py-2 text-xs font-medium text-white">
          + New Opportunity
        </button>
      </form>

      {success ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-900">
          {success}
        </div>
      ) : null}
      {error ? <ErrorState title="Pipeline Error" message={error} /> : null}

      {loading ? (
        <LoadingState label="Loading 9-stage pipeline..." />
      ) : opps.length === 0 ? (
        <EmptyState title="No Opportunities" description="Create an opportunity above to begin tracking stages." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-2.5">Opportunity</th>
                <th className="px-4 py-2.5">Division</th>
                <th className="px-4 py-2.5">Stage</th>
                <th className="px-4 py-2.5">Prob.</th>
                <th className="px-4 py-2.5">Est. Value</th>
                <th className="px-4 py-2.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {opps.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-2.5 font-medium text-slate-900">{o.name}</td>
                  <td className="px-4 py-2.5 text-slate-600">{o.business_division}</td>
                  <td className="px-4 py-2.5 font-medium text-blue-900">{o.stage}</td>
                  <td className="px-4 py-2.5 text-slate-600">{o.probability_pct}%</td>
                  <td className="px-4 py-2.5 text-slate-600">
                    ₹{(o.final_deal_value ?? o.estimated_deal_value ?? 0).toLocaleString()}
                  </td>
                  <td className="px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedOpp(o);
                        setTargetStage(o.stage);
                        setFinalDealValue(o.final_deal_value ? String(o.final_deal_value) : "");
                        setActualCloseDate(o.actual_close_date ?? "");
                        setRequirements(o.requirements_summary ?? "");
                      }}
                      className="rounded border border-slate-300 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Open Detail &amp; Proposals
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedOpp ? (
        <div className="grid gap-4 rounded-xl border border-blue-200 bg-white p-4 lg:grid-cols-2">
          <form onSubmit={handleUpdateOpp} className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Stage &amp; Requirements: {selectedOpp.name}</h3>
              <button type="button" onClick={() => setSelectedOpp(null)} className="text-xs text-slate-500">
                Close
              </button>
            </div>
            <select
              aria-label="Target Stage"
              value={targetStage}
              onChange={(e) => setTargetStage(e.target.value as OpportunityStage)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            >
              {OPPORTUNITY_STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <textarea
              rows={2}
              placeholder="Requirements summary..."
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            {targetStage === "Won" ? (
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  required
                  placeholder="Final Deal Value (₹)"
                  value={finalDealValue}
                  onChange={(e) => setFinalDealValue(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                />
                <input
                  type="date"
                  required
                  aria-label="Actual Close Date"
                  value={actualCloseDate}
                  onChange={(e) => setActualCloseDate(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                />
              </div>
            ) : null}
            {targetStage === "Lost" ? (
              <select
                aria-label="Lost Reason"
                value={lostReasonId}
                onChange={(e) => setLostReasonId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
              >
                <option value="">Select Lost Reason...</option>
                {lostReasons.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            ) : null}
            <button type="submit" className="rounded-lg bg-blue-900 px-4 py-2 text-xs font-medium text-white">
              Save Stage Transition
            </button>
          </form>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Proposals &amp; Commercial Approval</h3>
            <form onSubmit={handleCreateProposal} className="grid gap-2 sm:grid-cols-3">
              <input
                type="number"
                required
                placeholder="Value (₹)"
                value={propValue}
                onChange={(e) => setPropValue(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <input
                type="number"
                min={0}
                max={100}
                placeholder="Discount %"
                value={propDiscount}
                onChange={(e) => setPropDiscount(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
              />
              <button type="submit" className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white">
                + Create Proposal
              </button>
              <input
                type="text"
                required
                placeholder="Scope summary..."
                value={propScope}
                onChange={(e) => setPropScope(e.target.value)}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs sm:col-span-3"
              />
            </form>
            <div className="space-y-2">
              {proposals
                .filter((p) => p.opportunity_id === selectedOpp.id)
                .map((p) => (
                  <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-2.5 text-xs">
                    <div>
                      <span className="font-semibold">{p.proposal_number}</span>
                      <span className="ml-2 text-slate-500">v{p.version ?? 1}</span>
                      <span className="ml-2 rounded bg-slate-100 px-2 py-0.5 text-[11px]">{p.status}</span>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleProposalAction(p.id, "new_version")}
                        className="rounded border border-slate-300 px-2 py-1 text-[11px]"
                      >
                        New Version
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleProposalAction(p.id, "approve")}
                        className="rounded border border-emerald-300 bg-emerald-50 px-2 py-1 text-[11px] text-emerald-800"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleProposalAction(p.id, "submit")}
                        className="rounded border border-blue-300 bg-blue-50 px-2 py-1 text-[11px] text-blue-800"
                      >
                        Send
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import React, { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateCards";

interface ServiceRow {
  id: string;
  service_code: string;
  name: string;
  category?: string;
  description: string;
  indicative_timeline: string;
}

interface PartnerRow {
  id: string;
  name: string;
  specialty: string;
  status: string;
}

interface ProjectOppRow {
  id: string;
  name: string;
  stage: string;
  technical_feasibility_status?: "Pending" | "Approved" | "Rejected";
}

export function ProjectBdClient() {
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [partners, setPartners] = useState<PartnerRow[]>([]);
  const [opps, setOpps] = useState<ProjectOppRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [partnerName, setPartnerName] = useState("");
  const [partnerSpecialty, setPartnerSpecialty] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/thrive/project-bd");
      const json = (await res.json()) as {
        data?: ServiceRow[];
        partners?: PartnerRow[];
        opportunities?: ProjectOppRow[];
        error?: string;
      };
      if (!res.ok) {
        setError(json.error ?? "Failed to load Project BD.");
        return;
      }
      setServices(json.data ?? []);
      setPartners(json.partners ?? []);
      setOpps(json.opportunities ?? []);
    } catch {
      setError("Network error while loading Project BD.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleAddPartner(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const res = await fetch("/api/thrive/project-bd", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "partner",
        name: partnerName,
        specialty: partnerSpecialty,
      }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(json.error ?? "Failed to add partner.");
      return;
    }
    setPartnerName("");
    setPartnerSpecialty("");
    setSuccess("Delivery partner registered.");
    await loadData();
  }

  async function handleFeasibility(oppId: string, status: "Pending" | "Approved" | "Rejected") {
    const res = await fetch("/api/thrive/opportunities", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: oppId, technicalFeasibilityStatus: status }),
    });
    if (res.ok) {
      setSuccess(`Technical Feasibility marked ${status}.`);
      await loadData();
    }
  }

  return (
    <div className="space-y-4">
      {success ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-900">
          {success}
        </div>
      ) : null}
      {error ? <ErrorState title="Project BD Error" message={error} /> : null}

      {loading ? (
        <LoadingState label="Loading Project BD workspace..." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">
              Project Services Catalogue ({services.length})
            </h2>
            {services.length === 0 ? (
              <EmptyState title="No Services" description="No project services configured." />
            ) : (
              <ul className="space-y-2 text-xs">
                {services.map((s) => (
                  <li key={s.id} className="rounded-lg border border-slate-100 p-2.5">
                    <div className="flex justify-between">
                      <span className="font-medium text-slate-900">{s.name}</span>
                      <span className="text-slate-500">{s.indicative_timeline}</span>
                    </div>
                    <p className="mt-1 text-slate-600">{s.description}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h2 className="mb-3 text-sm font-semibold text-slate-900">
                Delivery Partners ({partners.length})
              </h2>
              <form onSubmit={handleAddPartner} className="mb-3 flex gap-2">
                <input
                  type="text"
                  required
                  placeholder="Partner Name"
                  value={partnerName}
                  onChange={(e) => setPartnerName(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Specialty"
                  value={partnerSpecialty}
                  onChange={(e) => setPartnerSpecialty(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
                <button type="submit" className="rounded-lg bg-blue-900 px-3 py-1.5 text-xs font-medium text-white">
                  + Partner
                </button>
              </form>
              <ul className="space-y-1.5 text-xs">
                {partners.map((p) => (
                  <li key={p.id} className="flex justify-between rounded bg-slate-50 px-3 py-1.5">
                    <span className="font-medium text-slate-800">{p.name}</span>
                    <span className="text-slate-500">{p.specialty}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h2 className="mb-3 text-sm font-semibold text-slate-900">
                Technical Feasibility Review ({opps.length})
              </h2>
              {opps.length === 0 ? (
                <EmptyState title="No Project Opportunities" description="Create Project BD opportunities in Pipeline." />
              ) : (
                <ul className="space-y-2 text-xs">
                  {opps.map((o) => (
                    <li key={o.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-2.5">
                      <div>
                        <p className="font-medium text-slate-900">{o.name}</p>
                        <p className="text-slate-500">Stage: {o.stage}</p>
                      </div>
                      <select
                        aria-label={`Feasibility for ${o.name}`}
                        value={o.technical_feasibility_status ?? "Pending"}
                        onChange={(e) =>
                          void handleFeasibility(o.id, e.target.value as "Pending" | "Approved" | "Rejected")
                        }
                        className="rounded border border-slate-300 px-2 py-1 text-xs"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

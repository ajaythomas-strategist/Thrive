"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ErrorState, LoadingState } from "@/components/ui/StateCards";
import type { RevenueSummary } from "@/lib/analytics/revenue";

interface AnalyticsResponse {
  scope: string;
  fy: string;
  division: string;
  summary: RevenueSummary;
  funnel: {
    totalLeads: number;
    totalOpportunities: number;
    activeCampaigns: number;
  };
}

export function AnalyticsClient() {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [fy, setFy] = useState("ALL");
  const [division, setDivision] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ fy, division });
      const res = await fetch(`/api/thrive/analytics/summary?${params.toString()}`);
      const json = (await res.json()) as AnalyticsResponse & { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Failed to load analytics.");
        return;
      }
      setData(json);
    } catch {
      setError("Network error while loading analytics.");
    } finally {
      setLoading(false);
    }
  }, [fy, division]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
        <label className="text-xs font-medium text-slate-600">Financial Year:</label>
        <select
          aria-label="Financial Year Filter"
          value={fy}
          onChange={(e) => setFy(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
        >
          <option value="ALL">All Financial Years</option>
          <option value="FY2026-27">FY 2026–27</option>
          <option value="FY2025-26">FY 2025–26</option>
        </select>

        <label className="ml-2 text-xs font-medium text-slate-600">Division:</label>
        <select
          aria-label="Division Filter"
          value={division}
          onChange={(e) => setDivision(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
        >
          <option value="ALL">Executive (All Divisions)</option>
          <option value="Training BD">Training BD</option>
          <option value="Project BD">Project BD</option>
        </select>
      </div>

      {error ? <ErrorState title="Analytics Error" message={error} /> : null}

      {loading || !data ? (
        <LoadingState label="Computing revenue & pipeline analytics..." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Won Revenue</p>
            <p className="mt-1 text-2xl font-semibold text-emerald-700">
              ₹{(data.summary.confirmedWonRevenue ?? 0).toLocaleString()}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">{data.summary.wonCount} Won deals</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Weighted Forecast</p>
            <p className="mt-1 text-2xl font-semibold text-blue-900">
              ₹{Math.round(data.summary.weightedForecast ?? 0).toLocaleString()}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              Win Rate: {data.summary.winRatePct !== null ? `${data.summary.winRatePct}%` : "N/A"}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Open Pipeline Value</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              ₹{(data.summary.estimatedRevenue ?? 0).toLocaleString()}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">{data.summary.lostCount} Lost deals</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs text-slate-500">Lead &amp; Marketing Funnel</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">{data.funnel.totalLeads} Leads</p>
            <p className="mt-1 text-[11px] text-slate-500">
              {data.funnel.totalOpportunities} Opps • {data.funnel.activeCampaigns} Active Campaigns
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

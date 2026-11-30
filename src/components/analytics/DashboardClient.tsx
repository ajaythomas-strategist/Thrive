"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ErrorState, LoadingState } from "@/components/ui/StateCards";
import type { RevenueSummary } from "@/lib/analytics/revenue";

interface SummaryData {
  summary: RevenueSummary;
  funnel: {
    totalLeads: number;
    totalOpportunities: number;
    activeCampaigns: number;
  };
}

export function DashboardClient() {
  const [data, setData] = useState<SummaryData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch("/api/thrive/analytics/summary");
        if (!res.ok) {
          setError("Unable to load dashboard summary.");
          return;
        }
        setData((await res.json()) as SummaryData);
      } catch {
        setError("Network error while loading dashboard.");
      }
    })();
  }, []);

  if (error) return <ErrorState title="Dashboard Error" message={error} />;
  if (!data) return <LoadingState label="Loading THRIVE summary..." />;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Won Revenue</p>
          <p className="mt-1 text-xl font-semibold text-emerald-700">
            ₹{(data.summary.confirmedWonRevenue ?? 0).toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Weighted Forecast</p>
          <p className="mt-1 text-xl font-semibold text-blue-900">
            ₹{Math.round(data.summary.weightedForecast ?? 0).toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Active Leads</p>
          <p className="mt-1 text-xl font-semibold text-slate-900">{data.funnel.totalLeads}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Active Campaigns</p>
          <p className="mt-1 text-xl font-semibold text-slate-900">{data.funnel.activeCampaigns}</p>
        </div>
      </div>

      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-3">
        <Link href="/crm/organisations" className="rounded-lg border border-slate-200 p-3 text-xs hover:bg-slate-50">
          <p className="font-semibold text-slate-900">Organisations &amp; Contacts</p>
          <p className="mt-0.5 text-slate-500">Manage institutional &amp; corporate accounts</p>
        </Link>
        <Link href="/pipeline" className="rounded-lg border border-slate-200 p-3 text-xs hover:bg-slate-50">
          <p className="font-semibold text-slate-900">9-Stage Sales Pipeline</p>
          <p className="mt-0.5 text-slate-500">Track deals, Won/Lost gates &amp; proposals</p>
        </Link>
        <Link href="/activities" className="rounded-lg border border-slate-200 p-3 text-xs hover:bg-slate-50">
          <p className="font-semibold text-slate-900">Follow-up Queue</p>
          <p className="mt-0.5 text-slate-500">Review overdue tasks and log calls</p>
        </Link>
      </div>
    </div>
  );
}

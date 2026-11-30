"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Briefcase, Building2, CalendarCheck, Megaphone, Sparkles, Target, TrendingUp } from "lucide-react";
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
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-white to-emerald-50/70 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-emerald-700">Won Revenue</p>
            <span className="rounded-lg bg-emerald-100 p-2 text-emerald-700">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-emerald-900">
            ₹{(data.summary.confirmedWonRevenue ?? 0).toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-white to-indigo-50/70 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-indigo-700">Weighted Forecast</p>
            <span className="rounded-lg bg-indigo-100 p-2 text-indigo-700">
              <Sparkles className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-indigo-950">
            ₹{Math.round(data.summary.weightedForecast ?? 0).toLocaleString()}
          </p>
        </div>

        <div className="rounded-2xl border border-sky-200/80 bg-gradient-to-br from-white to-sky-50/70 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-sky-700">Active Leads</p>
            <span className="rounded-lg bg-sky-100 p-2 text-sky-700">
              <Target className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-sky-950">{data.funnel.totalLeads}</p>
        </div>

        <div className="rounded-2xl border border-violet-200/80 bg-gradient-to-br from-white to-violet-50/70 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-violet-700">Active Campaigns</p>
            <span className="rounded-lg bg-violet-100 p-2 text-violet-700">
              <Megaphone className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-violet-950">{data.funnel.activeCampaigns}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/crm/organisations"
          className="group rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
        >
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg bg-emerald-100 p-2 text-emerald-700">
              <Building2 className="h-4 w-4" />
            </span>
            <p className="text-sm font-semibold text-slate-900">Organisations &amp; Contacts</p>
          </div>
          <p className="mt-2 text-xs text-slate-500">Manage institutional &amp; corporate accounts</p>
        </Link>

        <Link
          href="/pipeline"
          className="group rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
        >
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg bg-indigo-100 p-2 text-indigo-700">
              <Briefcase className="h-4 w-4" />
            </span>
            <p className="text-sm font-semibold text-slate-900">9-Stage Sales Pipeline</p>
          </div>
          <p className="mt-2 text-xs text-slate-500">Track deals, Won/Lost gates &amp; proposals</p>
        </Link>

        <Link
          href="/activities"
          className="group rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md"
        >
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg bg-amber-100 p-2 text-amber-700">
              <CalendarCheck className="h-4 w-4" />
            </span>
            <p className="text-sm font-semibold text-slate-900">Follow-up Queue</p>
          </div>
          <p className="mt-2 text-xs text-slate-500">Review overdue tasks and log calls</p>
        </Link>
      </div>
    </div>
  );
}

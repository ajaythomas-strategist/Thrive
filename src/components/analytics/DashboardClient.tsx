"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Briefcase,
  Building2,
  CalendarCheck,
  Megaphone,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { ErrorState, LoadingState, StatusBadge } from "@/components/ui/StateCards";
import type { RevenueSummary } from "@/lib/analytics/revenue";

interface PipelineStageStat {
  stage: string;
  count: number;
  value: number;
}

interface FollowUpPreview {
  id: string;
  title: string;
  due_at: string;
  priority: string;
  status: string;
}

interface ActivityPreview {
  id: string;
  title: string;
  status: string;
  business_division: string;
  created_at: string;
}

interface SummaryData {
  summary: RevenueSummary;
  funnel: {
    totalLeads: number;
    totalContacts?: number;
    totalOpportunities: number;
    activeCampaigns: number;
  };
  pipelineStages?: PipelineStageStat[];
  pendingFollowUps?: FollowUpPreview[];
  recentActivities?: ActivityPreview[];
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
  if (!data) return <LoadingState label="Loading THRIVE command center..." />;

  const stages = data.pipelineStages ?? [];
  const maxStageCount = Math.max(1, ...stages.map((s) => s.count));
  const estRev = data.summary.estimatedRevenue ?? 0;
  const propRev = data.summary.proposedRevenue ?? 0;
  const wonRev = data.summary.confirmedWonRevenue ?? 0;
  const maxRev = Math.max(1, estRev, propRev, wonRev);

  return (
    <div className="space-y-6">
      {/* Top 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-emerald-700">Won Revenue</p>
            <span className="rounded-xl bg-emerald-100 p-2 text-emerald-700">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            ₹{(data.summary.confirmedWonRevenue ?? 0).toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Confirmed closed deals</p>
        </div>

        <div className="rounded-2xl border border-indigo-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-indigo-700">Weighted Forecast</p>
            <span className="rounded-xl bg-indigo-100 p-2 text-indigo-700">
              <Sparkles className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            ₹{Math.round(data.summary.weightedForecast ?? 0).toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {data.funnel.totalOpportunities} active opportunities
          </p>
        </div>

        <div className="rounded-2xl border border-sky-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-sky-700">Leads &amp; Contacts</p>
            <span className="rounded-xl bg-sky-100 p-2 text-sky-700">
              <Target className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {data.funnel.totalLeads}
            <span className="ml-2 text-xs font-medium text-slate-500">
              ({data.funnel.totalContacts ?? 0} contacts)
            </span>
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Active CRM funnel</p>
        </div>

        <div className="rounded-2xl border border-violet-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-violet-700">Active Campaigns</p>
            <span className="rounded-xl bg-violet-100 p-2 text-violet-700">
              <Megaphone className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {data.funnel.activeCampaigns}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">Running outreach programs</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/leads"
          className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm transition hover:border-sky-300 hover:shadow"
        >
          <span className="rounded-xl bg-sky-100 p-2 text-sky-700">
            <Plus className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-semibold text-slate-900">Add New Lead</p>
            <p className="text-[11px] text-slate-500">Capture &amp; assign prospect</p>
          </div>
        </Link>
        <Link
          href="/crm/contacts"
          className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm transition hover:border-emerald-300 hover:shadow"
        >
          <span className="rounded-xl bg-emerald-100 p-2 text-emerald-700">
            <Users className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-semibold text-slate-900">Add Contact &amp; College</p>
            <p className="text-[11px] text-slate-500">Directory + WhatsApp chat</p>
          </div>
        </Link>
        <Link
          href="/pipeline"
          className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm transition hover:border-indigo-300 hover:shadow"
        >
          <span className="rounded-xl bg-indigo-100 p-2 text-indigo-700">
            <Briefcase className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-semibold text-slate-900">9-Stage Pipeline</p>
            <p className="text-[11px] text-slate-500">Progress deals &amp; proposals</p>
          </div>
        </Link>
        <Link
          href="/crm/organisations"
          className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-sm transition hover:border-amber-300 hover:shadow"
        >
          <span className="rounded-xl bg-amber-100 p-2 text-amber-700">
            <Building2 className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-semibold text-slate-900">Organisations</p>
            <p className="text-[11px] text-slate-500">Colleges &amp; corporate accounts</p>
          </div>
        </Link>
      </div>

      {/* Pipeline Chart & Division Split */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Opportunity Pipeline</h2>
            <Link href="/pipeline" className="text-xs font-medium text-indigo-600 hover:underline">
              Open pipeline →
            </Link>
          </div>
          {stages.length === 0 ? (
            <p className="mt-4 text-xs text-slate-500">
              No opportunities yet. Convert a qualified lead or create an opportunity to see stage bars.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {stages.map((s) => (
                <div key={s.stage} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-700">{s.stage}</span>
                    <span className="text-slate-500">
                      {s.count} • ₹{Math.round(s.value).toLocaleString()}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${Math.max(8, Math.round((s.count / maxStageCount) * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Revenue Funnel Comparison */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Revenue Funnel</h2>
            <StatusBadge
              label={data.summary.winRatePct !== null ? `${data.summary.winRatePct}% Win` : "N/A Win"}
              tone="emerald"
            />
          </div>
          <p className="mt-1 text-xs text-slate-500">Estimated vs Proposed vs Won (INR)</p>
          <div className="mt-4 space-y-4">
            <div>
              <div className="flex justify-between text-xs">
                <span className="font-medium text-sky-700">Estimated Pipeline</span>
                <span className="font-semibold text-slate-900">₹{estRev.toLocaleString()}</span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-sky-100">
                <div
                  className="h-full rounded-full bg-sky-500"
                  style={{ width: `${Math.round((estRev / maxRev) * 100)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs">
                <span className="font-medium text-indigo-700">Proposed Revenue</span>
                <span className="font-semibold text-slate-900">₹{propRev.toLocaleString()}</span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-indigo-100">
                <div
                  className="h-full rounded-full bg-indigo-500"
                  style={{ width: `${Math.round((propRev / maxRev) * 100)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs">
                <span className="font-medium text-emerald-700">Confirmed Won</span>
                <span className="font-semibold text-slate-900">₹{wonRev.toLocaleString()}</span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-emerald-100">
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{ width: `${Math.round((wonRev / maxRev) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Follow-up Reminders & Recent Activities */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarCheck className="h-4 w-4 text-amber-600" />
              <h2 className="text-sm font-semibold text-slate-900">Pending Follow-ups</h2>
            </div>
            <Link href="/activities" className="text-xs font-medium text-indigo-600 hover:underline">
              View all →
            </Link>
          </div>
          {(data.pendingFollowUps ?? []).length === 0 ? (
            <p className="mt-4 text-xs text-slate-500">All caught up — no pending follow-ups.</p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {(data.pendingFollowUps ?? []).map((f) => (
                <li key={f.id} className="flex items-center justify-between py-2.5 text-xs">
                  <div>
                    <p className="font-medium text-slate-900">{f.title}</p>
                    <p className="text-[11px] text-slate-500">
                      Due: {new Date(f.due_at).toLocaleDateString()}
                    </p>
                  </div>
                  <StatusBadge
                    label={f.priority}
                    tone={f.priority === "High" || f.priority === "Urgent" ? "rose" : "amber"}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-indigo-600" />
              <h2 className="text-sm font-semibold text-slate-900">Recent Activities</h2>
            </div>
            <Link href="/activities" className="text-xs font-medium text-indigo-600 hover:underline">
              Activity log →
            </Link>
          </div>
          {(data.recentActivities ?? []).length === 0 ? (
            <p className="mt-4 text-xs text-slate-500">No recent activities logged yet.</p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {(data.recentActivities ?? []).map((a) => (
                <li key={a.id} className="flex items-center justify-between py-2.5 text-xs">
                  <div>
                    <p className="font-medium text-slate-900">{a.title}</p>
                    <p className="text-[11px] text-slate-500">{a.business_division}</p>
                  </div>
                  <StatusBadge label={a.status} tone={a.status === "Completed" ? "emerald" : "sky"} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

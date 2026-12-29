"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import {
  Megaphone,
  Share2,
  BarChart3,
  CalendarClock,
  Plus,
  Target,
  MousePointerClick,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { useThrive } from "@/lib/data/store";
import type { CampaignStatus, MarketingCampaign } from "@/types/domain";
import { SEGMENT_META, formatMoney, cn } from "@/lib/utils";
import { AnimatedTabs, GlassModal, PageShell } from "@/components/motion/primitives";
import {
  Badge,
  Button,
  Field,
  GlassCard,
  Input,
  KpiCard,
  ProgressBar,
  SectionHeader,
  Select,
} from "@/components/ui/glass";
import { SocialContentPlanner } from "@/components/features/marketing/social-content-planner";
import { SegmentDailyPlanner } from "@/components/shared/daily-planner";

type MarketingTab = "campaigns" | "content" | "analytics" | "planner";

function MarketingContent() {
  const sp = useSearchParams();
  const initialTab = (sp.get("tab") as MarketingTab) || "campaigns";
  const [tab, setTab] = useState<MarketingTab>(
    ["campaigns", "content", "analytics", "planner"].includes(initialTab)
      ? initialTab
      : "campaigns"
  );

  const { data, activeUser, canViewFinancials, addCampaign, updateCampaign } = useThrive();
  const currency = data.settings.currency;

  const [segmentFilter, setSegmentFilter] = useState<
    "all" | "colleges" | "courses" | "projects" | "corporate"
  >("all");
  const [campaignModal, setCampaignModal] = useState(false);

  const [cName, setCName] = useState("");
  const [cSeg, setCSeg] = useState<MarketingCampaign["segment"]>("courses");
  const [cChannel, setCChannel] = useState(data.channelsMaster[0]?.name ?? "Instagram");
  const [cBudget, setCBudget] = useState("40000");
  const [cGoal, setCGoal] = useState("");

  const filteredCampaigns = useMemo(
    () =>
      data.campaigns.filter((c) =>
        segmentFilter === "all" ? true : c.segment === segmentFilter
      ),
    [data.campaigns, segmentFilter]
  );

  const stats = useMemo(() => {
    const budget = filteredCampaigns.reduce((s, c) => s + c.budget, 0);
    const spent = filteredCampaigns.reduce((s, c) => s + c.spent, 0);
    const leads = filteredCampaigns.reduce((s, c) => s + c.leads, 0);
    const clicks = filteredCampaigns.reduce((s, c) => s + c.clicks, 0);
    const conversions = filteredCampaigns.reduce((s, c) => s + c.conversions, 0);
    const revenue = filteredCampaigns.reduce((s, c) => s + c.revenueGenerated, 0);
    const cpl = leads > 0 ? Math.round(spent / leads) : 0;
    const roas = spent > 0 ? (revenue / spent).toFixed(1) : "0";
    return { budget, spent, leads, clicks, conversions, revenue, cpl, roas };
  }, [filteredCampaigns]);

  const chartData = useMemo(
    () =>
      filteredCampaigns.map((c) => ({
        name: c.channel,
        _1_Leads: c.leads,
        _2_Conversions: c.conversions,
        Spent: c.spent,
      })),
    [filteredCampaigns]
  );

  const handleAddCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim()) return;
    addCampaign({
      name: cName.trim(),
      segment: cSeg,
      channel: cChannel,
      status: "draft",
      ownerId: activeUser.id,
      startDate: "2027-01-01",
      endDate: "2027-01-31",
      budget: Number(cBudget) || 0,
      spent: 0,
      impressions: 0,
      clicks: 0,
      leads: 0,
      conversions: 0,
      revenueGenerated: 0,
      goal: cGoal.trim() || "Drive qualified leads",
    });
    setCName("");
    setCGoal("");
    setCampaignModal(false);
    toast.success("Marketing campaign created");
  };

  return (
    <PageShell>
      <SectionHeader
        accentClass="from-rose-600 to-pink-600"
        title="Marketing"
        actions={
          <Button
            variant="gradient"
            gradientClass="from-rose-600 to-pink-600"
            size="sm"
            onClick={() => setCampaignModal(true)}
          >
            <Plus className="h-4 w-4" />
            New Campaign
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total Leads"
          value={`${stats.leads}`}
          subtext={`${stats.conversions} conversions`}
          delta={`${Math.round((stats.conversions / Math.max(1, stats.leads)) * 100)}% CVR`}
          accentGradient="from-rose-600 to-pink-600"
          icon={<Target className="h-5 w-5" />}
        />
        <KpiCard
          label="Total Clicks"
          value={stats.clicks.toLocaleString("en-IN")}
          subtext={`${filteredCampaigns.length} tracked campaigns`}
          accentGradient="from-violet-600 to-indigo-600"
          icon={<MousePointerClick className="h-5 w-5" />}
        />
        <KpiCard
          label="Ad Spend / Budget"
          value={formatMoney(stats.spent, currency, true)}
          subtext={`Budget: ${formatMoney(stats.budget, currency, true)} • CPL: ${formatMoney(stats.cpl, currency)}`}
          accentGradient="from-amber-500 to-orange-500"
          icon={<Megaphone className="h-5 w-5" />}
          restricted={!canViewFinancials}
        />
        <KpiCard
          label="Attributed Revenue"
          value={formatMoney(stats.revenue, currency, true)}
          subtext={`${stats.roas}x blended ROAS`}
          delta={`${stats.roas}x`}
          accentGradient="from-emerald-600 to-teal-500"
          icon={<TrendingUp className="h-5 w-5" />}
          restricted={!canViewFinancials}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <AnimatedTabs<MarketingTab>
          layoutId="marketing-tabs"
          accentClass="from-rose-600 to-pink-600"
          value={tab}
          onChange={setTab}
          options={[
            { value: "campaigns", label: "Campaigns", badge: filteredCampaigns.length, icon: <Megaphone className="h-4 w-4" /> },
            { value: "content", label: "Social Content Planner", badge: data.socialContent.length, icon: <Share2 className="h-4 w-4" /> },
            { value: "analytics", label: "Analytics", icon: <BarChart3 className="h-4 w-4" /> },
            { value: "planner", label: "Daily Planner", icon: <CalendarClock className="h-4 w-4" /> },
          ]}
        />

        <Select
          className="w-auto min-w-[170px] py-2 text-xs font-semibold"
          value={segmentFilter}
          onChange={(e) =>
            setSegmentFilter(
              e.target.value as "all" | "colleges" | "courses" | "projects" | "corporate"
            )
          }
        >
          <option value="all">All Business Segments</option>
          <option value="colleges">Colleges</option>
          <option value="courses">Online &amp; Office Courses</option>
          <option value="projects">Client Projects</option>
          <option value="corporate">Corporate Trainings</option>
        </Select>
      </div>

      {/* 1. CAMPAIGNS */}
      {tab === "campaigns" && (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredCampaigns.map((c) => {
            const seg = SEGMENT_META[c.segment];
            const pct = c.budget > 0 ? Math.round((c.spent / c.budget) * 100) : 0;
            const cpl = c.leads > 0 ? Math.round(c.spent / c.leads) : 0;
            return (
              <GlassCard key={c.id} className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge className={cn(seg.badgeBg, seg.badgeText)}>{seg.short}</Badge>
                      <Badge className="bg-rose-500/12 text-rose-700">{c.channel}</Badge>
                    </div>
                    <h3 className="mt-2 text-base font-semibold text-slate-900">{c.name}</h3>
                    <p className="mt-0.5 text-xs text-slate-500">{c.goal}</p>
                  </div>
                  <Select
                    className="w-28 py-1 text-xs font-bold"
                    value={c.status}
                    onChange={(e) =>
                      updateCampaign(c.id, { status: e.target.value as CampaignStatus })
                    }
                  >
                    <option value="draft">Draft</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="live">Live</option>
                    <option value="paused">Paused</option>
                    <option value="completed">Completed</option>
                  </Select>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="glass-subtle rounded-xl p-2">
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Leads</p>
                    <p className="tabular text-base font-semibold text-slate-900">{c.leads}</p>
                  </div>
                  <div className="glass-subtle rounded-xl p-2">
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Converted</p>
                    <p className="tabular text-base font-semibold text-emerald-700">{c.conversions}</p>
                  </div>
                  <div className="glass-subtle rounded-xl p-2">
                    <p className="text-[10px] font-bold text-slate-500 uppercase">CPL</p>
                    <p className="tabular text-base font-semibold text-rose-700">
                      {canViewFinancials ? formatMoney(cpl, currency) : "—"}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold text-slate-600">
                    <span>Budget Utilized</span>
                    <span className="tabular">
                      {canViewFinancials
                        ? `${formatMoney(c.spent, currency, true)} / ${formatMoney(c.budget, currency, true)}`
                        : `${pct}%`}
                    </span>
                  </div>
                  <ProgressBar value={pct} gradientClass="from-rose-600 to-pink-500" />
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {/* 2. SOCIAL MEDIA CONTENT PLANNER */}
      {tab === "content" && <SocialContentPlanner segmentFilter={segmentFilter} />}

      {/* 3. ANALYTICS */}
      {tab === "analytics" && (
        <GlassCard>
          <h3 className="mb-4 text-[16px] font-semibold tracking-[-0.02em] text-slate-900">
            Channel Performance
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barGap={6} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#5C6D64", fontSize: 12, fontWeight: 500 }}
                  axisLine={{ stroke: "#ECE8DE" }}
                  tickLine={false}
                  dy={6}
                />
                <YAxis
                  tick={{ fill: "#75847B", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={40}
                />
                <Tooltip
                  cursor={{ fill: "rgba(23, 76, 60, 0.04)", radius: 8 }}
                  contentStyle={{
                    background: "#FFFFFF",
                    borderRadius: "14px",
                    border: "1px solid #E8E5DA",
                    boxShadow: "0 12px 30px -10px rgba(23,44,39,0.14)",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="_1_Leads" name="Leads" fill="#D97745" radius={[6, 6, 0, 0]} maxBarSize={32} />
                <Bar dataKey="_2_Conversions" name="Conversions" fill="#174C3C" radius={[6, 6, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex items-center justify-center gap-6 border-t border-[#F0EDE4] pt-3 text-[12px] font-medium text-[#5C6D64]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#D97745]" />
              Leads
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#174C3C]" />
              Conversions
            </span>
          </div>
        </GlassCard>
      )}

      {/* 4. DAILY PLANNER */}
      {tab === "planner" && (
        <SegmentDailyPlanner
          segment="marketing"
          title="Marketing & Social Media Daily Planner"
          accentGradient="from-rose-600 to-pink-600"
        />
      )}

      <GlassModal open={campaignModal} onClose={() => setCampaignModal(false)} title="Create Marketing Campaign">
        <form onSubmit={handleAddCampaign} className="space-y-3.5">
          <Field label="Campaign Name">
            <Input value={cName} onChange={(e) => setCName(e.target.value)} required placeholder="e.g., Feb College Seminar Outreach" />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Target Segment">
              <Select value={cSeg} onChange={(e) => setCSeg(e.target.value as MarketingCampaign["segment"])}>
                <option value="colleges">Colleges</option>
                <option value="courses">Online &amp; Office Courses</option>
                <option value="projects">Client Projects</option>
                <option value="corporate">Corporate Trainings</option>
              </Select>
            </Field>
            <Field label="Channel (Master)">
              <Select value={cChannel} onChange={(e) => setCChannel(e.target.value)}>
                {data.channelsMaster.map((ch) => (
                  <option key={ch.id} value={ch.name}>{ch.name}</option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label="Budget (INR)">
            <Input type="number" value={cBudget} onChange={(e) => setCBudget(e.target.value)} />
          </Field>
          <Field label="Goal">
            <Input value={cGoal} onChange={(e) => setCGoal(e.target.value)} placeholder="e.g., Generate 80 student demo signups" />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setCampaignModal(false)}>Cancel</Button>
            <Button type="submit" variant="gradient" gradientClass="from-rose-600 to-pink-600">Create Campaign</Button>
          </div>
        </form>
      </GlassModal>
    </PageShell>
  );
}

export default function MarketingPage() {
  return (
    <Suspense fallback={<div className="glass-panel h-96 animate-pulse rounded-2xl" />}>
      <MarketingContent />
    </Suspense>
  );
}

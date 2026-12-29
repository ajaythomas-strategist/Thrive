"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import {
  IndianRupee,
  TrendingUp,
  Wallet,
  Clock,
  Flame,
  ArrowUpRight,
  CalendarClock,
  Megaphone,
  GraduationCap,
  Laptop,
  Briefcase,
  Building2,
  Share2,
  Lock,
  ArrowRight,
} from "lucide-react";
import { useThrive } from "@/lib/data/store";
import {
  formatMoney,
  formatHour,
  MONTH_SHORT,
  SEGMENT_META,
  todayISO,
  cn,
} from "@/lib/utils";
import {
  PageShell,
  StaggerGrid,
  StaggerItem,
  FadeIn,
} from "@/components/motion/primitives";
import {
  GlassCard,
  Badge,
  Button,
  ProgressBar,
  Avatar,
} from "@/components/ui/glass";

export default function DashboardPage() {
  const { data, activeUser, canViewFinancials } = useThrive();
  const currency = data.settings.currency;

  const financials = useMemo(() => {
    const collegeContract = data.collegeBatches.reduce(
      (s, b) => s + b.totalContractAmount,
      0
    );
    const courseContract = data.courseLeads
      .filter((l) => l.stage === "enrolled")
      .reduce((s, l) => s + Math.max(0, l.courseFee - l.discount), 0);
    const projectContract = data.clientProjects
      .filter((p) => p.stage !== "lost" && p.stage !== "lead")
      .reduce((s, p) => s + p.contractValue, 0);
    const corpContract = data.corporateDeals
      .filter((d) =>
        ["confirmed", "delivering", "completed", "proposal"].includes(d.stage)
      )
      .reduce((s, d) => s + d.contractValue, 0);

    const bySeg = (seg: "colleges" | "courses" | "projects" | "corporate") => {
      const received = data.financialEntries
        .filter((e) => e.segment === seg && e.type === "payment")
        .reduce((s, e) => s + e.amount, 0);
      const expenses = data.financialEntries
        .filter((e) => e.segment === seg && e.type === "expense")
        .reduce((s, e) => s + e.amount, 0);
      return { received, expenses, profit: received - expenses };
    };

    const col = bySeg("colleges");
    const crs = bySeg("courses");
    const prj = bySeg("projects");
    const crp = bySeg("corporate");

    const totalContract =
      collegeContract + courseContract + projectContract + corpContract;
    const totalReceived = col.received + crs.received + prj.received + crp.received;
    const totalExpenses = col.expenses + crs.expenses + prj.expenses + crp.expenses;
    const netProfit = totalReceived - totalExpenses;
    const pending = Math.max(0, totalContract - totalReceived);
    const marginPct =
      totalReceived > 0 ? Math.round((netProfit / totalReceived) * 100) : 0;

    return {
      totalContract,
      totalReceived,
      totalExpenses,
      netProfit,
      pending,
      marginPct,
      chart: [
        { name: "Colleges", _1_Revenue: col.received, _2_Expenses: col.expenses, _3_Profit: col.profit },
        { name: "Courses", _1_Revenue: crs.received, _2_Expenses: crs.expenses, _3_Profit: crs.profit },
        { name: "Projects", _1_Revenue: prj.received, _2_Expenses: prj.expenses, _3_Profit: prj.profit },
        { name: "Corporate", _1_Revenue: crp.received, _2_Expenses: crp.expenses, _3_Profit: crp.profit },
      ],
    };
  }, [data]);

  const yoyWindow = useMemo(
    () => data.yoyRenewals.filter((r) => [12, 1, 2].includes(r.lastYearMonth)),
    [data.yoyRenewals]
  );

  const todayBlocks = useMemo(
    () =>
      data.calendarEvents
        .filter((e) => e.date === todayISO())
        .sort((a, b) => a.startHour - b.startHour),
    [data.calendarEvents]
  );

  const marketingTotals = useMemo(() => {
    const spent = data.campaigns.reduce((s, c) => s + c.spent, 0);
    const budget = data.campaigns.reduce((s, c) => s + c.budget, 0);
    const leads = data.campaigns.reduce((s, c) => s + c.leads, 0);
    const conversions = data.campaigns.reduce((s, c) => s + c.conversions, 0);
    return { spent, budget, leads, conversions };
  }, [data.campaigns]);

  const upcomingContent = useMemo(
    () =>
      data.socialContent
        .filter((s) => s.stage !== "published")
        .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate))
        .slice(0, 4),
    [data.socialContent]
  );

  const openYoyCount = yoyWindow.filter(
    (r) =>
      r.renewalStatus !== "renewed" &&
      r.renewalStatus !== "declined" &&
      r.renewalStatus !== "not_interested"
  ).length;

  return (
    <PageShell className="space-y-5">
      {/* SIGNATURE HERO WELCOME CARD WITH ORGANIC FLOWING WAVES */}
      <div className="glass-panel relative overflow-hidden rounded-2xl bg-white px-6 py-5 sm:px-7 sm:py-6">
        {/* Layered Nordic Luxe sweeping wave artwork */}
        <svg
          viewBox="0 0 380 180"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="pointer-events-none absolute top-0 right-0 bottom-0 hidden h-full w-[250px] md:block xl:w-[320px]"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M380 0C325 22 292 66 248 112C210 150 164 168 120 180H380V0Z" fill="#174C3C" />
          <path d="M380 42C322 58 282 102 240 136C208 160 172 171 140 180H380V42Z" fill="#268C83" fillOpacity="0.6" />
          <path d="M380 86C334 95 296 128 254 154C222 171 194 176 168 180H380V86Z" fill="#FBF0DF" />
          <path d="M380 106C324 116 282 146 232 170C208 178 186 180 172 180H380V106Z" fill="#D97745" />
          <path d="M380 144C338 152 306 168 274 180H380V144Z" fill="#D5A642" fillOpacity="0.55" />
        </svg>

        <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:pr-44 xl:pr-52">
          <div>
            <p className="mb-1 text-[11px] font-semibold tracking-[0.07em] text-[#75847B] uppercase">
              Monday, 28 Dec 2026
            </p>
            <h1 className="text-2xl font-semibold tracking-[-0.03em] text-[#1E2C27] sm:text-[30px]">
              Welcome back, {activeUser.name.split(" ")[0]}
            </h1>
          </div>

          <div className="relative z-20 flex flex-wrap items-center gap-2">
            <Link href="/work?tab=calendar">
              <Button variant="secondary" size="sm" className="rounded-full bg-white shadow-sm">
                <CalendarClock className="h-3.5 w-3.5 text-[#174C3C]" />
                Open Calendar
              </Button>
            </Link>
            <Link href="/colleges?tab=renewals">
              <Button
                variant="gradient"
                gradientClass="from-[#D97745] to-[#C25E2E]"
                size="sm"
                className="rounded-full shadow-[0_6px_16px_-6px_rgba(217,119,69,0.55)]"
              >
                <Flame className="h-3.5 w-3.5" />
                YoY Renewals ({openYoyCount})
              </Button>
            </Link>
            <Link href="/marketing?tab=content">
              <Button variant="secondary" size="sm" className="rounded-full bg-white shadow-sm">
                <Share2 className="h-3.5 w-3.5 text-[#268C83]" />
                Content Planner
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* SIGNATURE KPI BENTO ROW (Dark Forest #174C3C Primary Card!) */}
      <StaggerGrid className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: Dark Forest Hero KPI */}
        <StaggerItem>
          <div className="relative h-full overflow-hidden rounded-2xl border border-[#144234] bg-[#174C3C] p-5 text-white shadow-[0_12px_30px_-14px_rgba(23,76,60,0.55)]">
            <svg
              viewBox="0 0 220 120"
              fill="none"
              className="pointer-events-none absolute right-0 bottom-0 h-28 w-44 opacity-50"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M220 20C165 36 128 84 62 120H220V20Z"
                fill="#268C83"
                fillOpacity="0.45"
              />
              <path
                d="M220 62C174 72 138 100 100 120H220V62Z"
                fill="#3DA093"
                fillOpacity="0.3"
              />
            </svg>
            <div className="relative flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-[0.06em] text-[#C8DDD2] uppercase">
                  Payment Received
                </p>
                {canViewFinancials ? (
                  <p className="tabular mt-2 text-[28px] font-semibold leading-none tracking-[-0.03em] text-white">
                    {formatMoney(financials.totalReceived, currency, true)}
                  </p>
                ) : (
                  <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1 text-xs font-medium text-white/90">
                    <Lock className="h-3.5 w-3.5" /> Restricted
                  </div>
                )}
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/14 text-white backdrop-blur-xs">
                <IndianRupee className="h-4 w-4" />
              </div>
            </div>
            {canViewFinancials && (
              <div className="relative mt-4 flex flex-wrap items-center gap-2">
                <span className="tabular text-[12px] text-[#CDE0D6]">
                  of {formatMoney(financials.totalContract, currency, true)} pipeline
                </span>
              </div>
            )}
          </div>
        </StaggerItem>

        {/* Card 2: Soft Mint Glass Profit Card */}
        <StaggerItem>
          <div className="relative h-full overflow-hidden rounded-2xl border border-[#DCE8E0] bg-gradient-to-br from-[#F3F8F5] via-[#EBF4EF] to-[#FFFFFF] p-5 shadow-[0_1px_2px_rgba(23,44,39,0.03),0_10px_28px_-14px_rgba(23,44,39,0.08)]">
            <svg
              viewBox="0 0 220 110"
              fill="none"
              className="pointer-events-none absolute right-0 bottom-0 h-24 w-44 opacity-60"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M220 35C168 48 126 88 76 110H220V35Z"
                fill="#D4E8DF"
                fillOpacity="0.55"
              />
            </svg>
            <div className="relative flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-[0.06em] text-[#5B7266] uppercase">
                  Net Realized Profit
                </p>
                {canViewFinancials ? (
                  <p className="tabular mt-2 text-[28px] font-semibold leading-none tracking-[-0.03em] text-[#174C3C]">
                    {formatMoney(financials.netProfit, currency, true)}
                  </p>
                ) : (
                  <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#E3EEE8] px-2.5 py-1 text-xs font-medium text-[#5B7266]">
                    <Lock className="h-3.5 w-3.5" /> Restricted
                  </div>
                )}
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D9EBE2] text-[#174C3C]">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
            {canViewFinancials && (
              <div className="relative mt-4 flex flex-wrap items-center gap-2">
                <span className="tabular inline-flex items-center rounded-full bg-[#D9EBE2] px-2 py-0.5 text-[10.5px] font-semibold text-[#174C3C]">
                  {financials.marginPct}% Margin
                </span>
                <span className="text-[12px] text-[#5B7266]">
                  of {formatMoney(financials.totalReceived, currency, true)} received
                </span>
              </div>
            )}
          </div>
        </StaggerItem>

        {/* Card 3: Pending Receivables */}
        <StaggerItem>
          <GlassCard className="h-full bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-[0.06em] text-[#75847B] uppercase">
                  Pending Receivables
                </p>
                {canViewFinancials ? (
                  <p className="tabular mt-2 text-[28px] font-semibold leading-none tracking-[-0.03em] text-[#1E2C27]">
                    {formatMoney(financials.pending, currency, true)}
                  </p>
                ) : (
                  <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#F0EDE4] px-2.5 py-1 text-xs font-medium text-[#75847B]">
                    <Lock className="h-3.5 w-3.5" /> Restricted
                  </div>
                )}
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#E29354] to-[#D97745] text-white shadow-sm">
                <Clock className="h-4 w-4" />
              </div>
            </div>
            {canViewFinancials && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-[#FBF0DF] px-2 py-0.5 text-[10.5px] font-semibold text-[#A05626]">
                  Follow up
                </span>
                <span className="tabular text-[12px] text-[#75847B]">
                  Expenses: {formatMoney(financials.totalExpenses, currency, true)}
                </span>
              </div>
            )}
          </GlassCard>
        </StaggerItem>

        {/* Card 4: Marketing Leads */}
        <StaggerItem>
          <GlassCard className="h-full bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-[0.06em] text-[#75847B] uppercase">
                  Marketing Leads
                </p>
                <p className="tabular mt-2 text-[28px] font-semibold leading-none tracking-[-0.03em] text-[#1E2C27]">
                  {marketingTotals.leads}
                </p>
              </div>
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#D97745] to-[#C25C2E] text-white shadow-sm">
                <Megaphone className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="tabular inline-flex items-center rounded-full bg-[#E6F2F0] px-2 py-0.5 text-[10.5px] font-semibold text-[#1D6D66]">
                {Math.round(
                  (marketingTotals.conversions / Math.max(1, marketingTotals.leads)) *
                    100
                )}
                % CVR
              </span>
              <span className="truncate text-[12px] text-[#75847B]">
                {marketingTotals.conversions} conversions across {data.campaigns.length} campaigns
              </span>
            </div>
          </GlassCard>
        </StaggerItem>
      </StaggerGrid>

      {/* HORIZONTAL SEGMENT QUICK CARDS */}
      <FadeIn delay={0.06}>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              href: "/colleges",
              label: "Colleges",
              stat: `${data.collegeDeals.length} Dept Deals`,
              sub: `${data.collegeBatches.filter((b) => b.status === "ongoing").length} Ongoing • ${yoyWindow.length} YoY Radar`,
              iconBg: "bg-[#174C3C] text-white",
              icon: <GraduationCap className="h-5 w-5" />,
            },
            {
              href: "/courses",
              label: "Online & Office",
              stat: `${data.courseLeads.filter((l) => l.stage === "enrolled").length} Enrolled`,
              sub: `${data.courseLeads.filter((l) => l.stage !== "enrolled" && l.stage !== "lost" && l.stage !== "not_interested").length} Warm Leads • ${data.courseBatches.length} Cohorts`,
              iconBg: "bg-[#DCECE4] text-[#174C3C]",
              icon: <Laptop className="h-5 w-5" />,
            },
            {
              href: "/projects",
              label: "Client Projects",
              stat: `${data.clientProjects.length} Projects`,
              sub: `${data.clientProjects.filter((p) => p.stage === "in_progress" || p.stage === "review").length} Active Delivery`,
              iconBg: "bg-[#FCE6D4] text-[#C86430]",
              icon: <Briefcase className="h-5 w-5" />,
            },
            {
              href: "/corporate",
              label: "Corporate",
              stat: `${data.corporateDeals.length} Accounts`,
              sub: `${data.corporateDeals.filter((d) => d.stage === "delivering").length} Live • ${data.corporateDeals.filter((d) => d.stage === "proposal" || d.stage === "needs_analysis").length} Pitching`,
              iconBg: "bg-[#FBF0D1] text-[#B88424]",
              icon: <Building2 className="h-5 w-5" />,
            },
          ].map((seg) => (
            <Link key={seg.href} href={seg.href}>
              <GlassCard
                hover
                className="relative flex h-full items-center gap-3.5 bg-white p-4"
              >
                <div
                  className={cn(
                    "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-xs",
                    seg.iconBg
                  )}
                >
                  {seg.icon}
                </div>
                <div className="min-w-0 flex-1 pr-4">
                  <p className="text-[10px] font-semibold tracking-[0.06em] text-[#75847B] uppercase">
                    {seg.label}
                  </p>
                  <p className="tabular mt-0.5 truncate text-[16px] font-semibold tracking-[-0.02em] text-[#1E2C27]">
                    {seg.stat}
                  </p>
                  <p className="mt-0.5 truncate text-[11.5px] text-[#75847B]">
                    {seg.sub}
                  </p>
                </div>
                <ArrowUpRight className="absolute top-3.5 right-3.5 h-4 w-4 text-[#93A098]" />
              </GlassCard>
            </Link>
          ))}
        </div>
      </FadeIn>

      {/* MAIN CHART + YOY RENEWAL RADAR */}
      <div className="grid gap-5 xl:grid-cols-12">
        {/* Segment Revenue, Expenses & Profit Chart */}
        <GlassCard className="bg-white xl:col-span-7">
          <div className="flex items-start justify-between gap-2 pb-4">
            <div>
              <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[#1E2C27]">
                Segment Revenue, Expenses &amp; Profit
              </h2>
              <p className="text-[12px] text-[#75847B]">{currency}</p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E9F3EA] text-[#174C3C]">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          {canViewFinancials ? (
            <>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={financials.chart} barGap={6} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <XAxis
                      dataKey="name"
                      tick={{ fill: "#5C6D64", fontSize: 12, fontWeight: 500 }}
                      axisLine={{ stroke: "#ECE8DE" }}
                      tickLine={false}
                      dy={6}
                    />
                    <YAxis
                      tickFormatter={(v) => formatMoney(Number(v), currency, true)}
                      tick={{ fill: "#75847B", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      width={60}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(23, 76, 60, 0.04)", radius: 8 }}
                      formatter={(val) => formatMoney(Number(val), currency)}
                      contentStyle={{
                        background: "#FFFFFF",
                        borderRadius: "14px",
                        border: "1px solid #E8E5DA",
                        boxShadow: "0 12px 30px -10px rgba(23,44,39,0.14)",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="_1_Revenue" name="Revenue" fill="#174C3C" radius={[6, 6, 0, 0]} maxBarSize={26} />
                    <Bar dataKey="_2_Expenses" name="Expenses" fill="#D97745" radius={[6, 6, 0, 0]} maxBarSize={26} />
                    <Bar dataKey="_3_Profit" name="Profit" fill="#D5A642" radius={[6, 6, 0, 0]} maxBarSize={26} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-6 border-t border-[#F0EDE4] pt-3 text-[12px] font-medium text-[#5C6D64]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#174C3C]" />
                  Revenue
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#D97745]" />
                  Expenses
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#D5A642]" />
                  Profit
                </span>
              </div>
            </>
          ) : (
            <div className="flex h-[270px] flex-col items-center justify-center rounded-xl bg-[#F7F5EF] text-center">
              <p className="text-sm font-semibold text-[#1E2C27]">
                Financial Chart Restricted
              </p>
              <p className="mt-1 max-w-xs text-xs text-[#75847B]">
                Profit &amp; expense analytics are visible only to Admins and authorized team members.
              </p>
            </div>
          )}
        </GlassCard>

        {/* YoY Renewal Radar */}
        <GlassCard className="bg-white xl:col-span-5">
          <div className="flex items-start justify-between gap-2 pb-3.5">
            <div>
              <div className="flex items-center gap-1.5">
                <Flame className="h-4 w-4 text-[#D97745]" />
                <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[#1E2C27]">
                  YoY Renewal Radar
                </h2>
              </div>
              <p className="mt-0.5 text-[12px] text-[#75847B]">Dec–Feb renewals</p>
            </div>
            <Link
              href="/colleges?tab=renewals"
              className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-[#174C3C] hover:underline"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {yoyWindow.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#DFDAD0] bg-[#FAF9F4] py-10 text-center">
                <p className="text-[12.5px] font-semibold text-[#1E2C27]">No YoY renewals added yet</p>
                <Link
                  href="/colleges?tab=renewals"
                  className="mt-1.5 inline-block text-[11.5px] font-semibold text-[#268C83] hover:underline"
                >
                  + Add past-year college →
                </Link>
              </div>
            ) : (
              yoyWindow.slice(0, 4).map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#ECE8DE] bg-[#FAF9F4] p-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="tabular shrink-0 rounded-md bg-[#FBF0DF] px-1.5 py-0.5 text-[10px] font-semibold text-[#945B1E]">
                      {MONTH_SHORT[r.lastYearMonth - 1]} &rsquo;{String(r.lastYearYear).slice(-2)}
                    </span>
                    <p className="truncate text-[13px] font-semibold text-[#1E2C27]">
                      {r.collegeName}
                    </p>
                  </div>
                  <p className="mt-1 truncate text-[11.5px] text-[#75847B]">
                    {r.department} • {r.lastYearCourse} • {r.lastYearStudents} students
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  {canViewFinancials && (
                    <p className="tabular text-[13px] font-semibold text-[#1E2C27]">
                      {formatMoney(r.lastYearRevenue, currency, true)}
                    </p>
                  )}
                  <Badge
                    className={cn(
                      "mt-1 capitalize font-semibold",
                      r.renewalStatus === "renewed" || r.renewalStatus === "proposal_sent"
                        ? "bg-[#E2EFE8] text-[#174C3C]"
                        : r.renewalStatus === "reached_out"
                        ? "bg-[#FBF0DF] text-[#945B1E]"
                        : r.renewalStatus === "declined" || r.renewalStatus === "not_interested"
                        ? "bg-[#F8ECEC] text-[#944444]"
                        : "bg-[#FBF0DF] text-[#A05626]"
                    )}
                  >
                    {r.renewalStatus.replace("_", " ")}
                  </Badge>
                </div>
              </div>
            ))
            )}
          </div>
        </GlassCard>
      </div>

      {/* BOTTOM: TODAY'S PLANNER + SOCIAL QUEUE */}
      <div className="grid gap-5 xl:grid-cols-12">
        <GlassCard className="bg-white xl:col-span-7">
          <div className="flex items-center justify-between pb-3.5">
            <div>
              <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[#1E2C27]">
                Today&rsquo;s Planner
              </h2>
              <p className="text-[12px] text-[#75847B]">Monday, Dec 28</p>
            </div>
            <Link href="/work?tab=calendar">
              <Button variant="secondary" size="xs">
                Open Full Calendar
              </Button>
            </Link>
          </div>
          <div className="space-y-2.5">
            {todayBlocks.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#DFDAD0] bg-[#FAF9F4] py-8 text-center text-[12px] text-[#75847B]">
                No time blocks scheduled for today.
              </div>
            ) : (
              todayBlocks.map((ev) => {
              const seg = SEGMENT_META[ev.segment];
              const owner = data.team.find((m) => m.id === ev.assigneeId);
              return (
                <div
                  key={ev.id}
                  className="flex items-center gap-3 rounded-xl border border-[#ECE8DE] bg-[#FAF9F4] p-3"
                >
                  <div
                    className="h-9 w-1 shrink-0 rounded-full"
                    style={{ backgroundColor: seg.hex }}
                  />
                  <div className="w-24 shrink-0">
                    <p className="tabular text-[12px] font-semibold text-[#1E2C27]">
                      {formatHour(ev.startHour)}
                    </p>
                    <p className="tabular text-[10.5px] text-[#75847B]">
                      {ev.durationHours}h block
                    </p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-[#1E2C27]">
                      {ev.title}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <Badge className={cn(seg.badgeBg, seg.badgeText)}>
                        {seg.short}
                      </Badge>
                      {ev.location && (
                        <span className="truncate text-[11px] text-[#75847B]">
                          {ev.location}
                        </span>
                      )}
                    </div>
                  </div>
                  {owner && (
                    <Avatar
                      initials={owner.avatarInitials}
                      color={owner.avatarColor}
                      size="xs"
                      title={owner.name}
                    />
                  )}
                </div>
              );
            })
            )}
          </div>
        </GlassCard>

        <GlassCard className="bg-white xl:col-span-5">
          <div className="flex items-center justify-between pb-3.5">
            <div>
              <h2 className="text-[16px] font-semibold tracking-[-0.02em] text-[#1E2C27]">
                Social Queue
              </h2>
            </div>
            <Link
              href="/marketing?tab=content"
              className="text-[12px] font-semibold text-[#D97745] hover:underline"
            >
              Open Planner →
            </Link>
          </div>
          <div className="space-y-2.5">
            {upcomingContent.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#DFDAD0] bg-[#FAF9F4] py-8 text-center text-[12px] text-[#75847B]">
                No upcoming posts scheduled.
              </div>
            ) : (
              upcomingContent.map((item) => {
              const seg = SEGMENT_META[item.segment];
              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#ECE8DE] bg-[#FAF9F4] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge className="bg-[#FBF0DF] text-[#9A4A22]">
                      {item.platform} • {item.format}
                    </Badge>
                    <span className="tabular text-[11px] font-medium text-[#75847B]">
                      {item.scheduledDate.slice(5)} • {item.scheduledTime}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[12.5px] font-semibold text-[#1E2C27]">
                    {item.title}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <Badge className={cn(seg.badgeBg, seg.badgeText)}>
                      {seg.short}
                    </Badge>
                    <span className="text-[10px] font-semibold tracking-wide text-[#75847B] uppercase">
                      {item.stage}
                    </span>
                  </div>
                </div>
              );
            })
            )}
          </div>

          <div className="mt-4 rounded-xl bg-[#F4F1E8] p-3.5">
            <div className="flex items-center justify-between text-[12px] font-semibold text-[#1E2C27]">
              <span>Marketing Budget Used</span>
              <span className="tabular">
                {canViewFinancials
                  ? `${formatMoney(marketingTotals.spent, currency, true)} / ${formatMoney(marketingTotals.budget, currency, true)}`
                  : `${Math.round((marketingTotals.spent / Math.max(1, marketingTotals.budget)) * 100)}%`}
              </span>
            </div>
            <ProgressBar
              className="mt-2"
              value={(marketingTotals.spent / Math.max(1, marketingTotals.budget)) * 100}
              gradientClass="from-[#D97745] to-[#D5A642]"
            />
          </div>
        </GlassCard>
      </div>
    </PageShell>
  );
}

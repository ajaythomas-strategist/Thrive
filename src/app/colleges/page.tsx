"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  GraduationCap,
  Layers,
  BookOpen,
  IndianRupee,
  Flame,
  CalendarClock,
  Plus,
  Phone,
  TrendingUp,
  Wallet,
  Clock,
  CalendarPlus,
  LayoutGrid,
  Table2,
  Search,
  Pencil,
  Trash2,
  AlertCircle,
  History,
  Mail,
  Send,
  MessageCircle,
  Handshake,
  FileText,
  Copy,
  Flame as HotIcon,
  ExternalLink,
  Link2,
} from "lucide-react";
import { toast } from "sonner";
import { useThrive } from "@/lib/data/store";
import type {
  CollegeActivityType,
  CollegeBatch,
  CollegeDepartmentDeal,
  CollegePipelineStage,
  RenewalStatus,
  YoYCollegeRenewal,
} from "@/types/domain";
import {
  MONTH_NAMES,
  MONTH_SHORT,
  computeEntityLedger,
  formatMoney,
  formatShortDate,
  todayISO,
  cn,
} from "@/lib/utils";
import {
  AnimatedTabs,
  GlassModal,
  PageShell,
} from "@/components/motion/primitives";
import {
  Avatar,
  Badge,
  Button,
  Field,
  GlassCard,
  Input,
  KpiCard,
  ProgressBar,
  SectionHeader,
  Select,
  Textarea,
  ViewToggle,
} from "@/components/ui/glass";
import { SegmentDailyPlanner } from "@/components/shared/daily-planner";
import { FinancialEntryModal } from "@/components/shared/financial-ledger-modal";

type CollegeTab = "pipeline" | "batches" | "financials" | "renewals" | "planner";

const STAGES: { key: CollegePipelineStage; label: string; dot: string }[] = [
  { key: "prospect", label: "Prospect", dot: "bg-slate-400" },
  { key: "contacted", label: "Contacted", dot: "bg-sky-500" },
  { key: "proposal", label: "Proposal", dot: "bg-violet-500" },
  { key: "follow_up", label: "Follow-Up", dot: "bg-amber-500" },
  { key: "confirmed", label: "Confirmed", dot: "bg-indigo-600" },
  { key: "active", label: "Active", dot: "bg-blue-600" },
  { key: "completed", label: "Completed", dot: "bg-emerald-600" },
  { key: "not_interested", label: "Not Interested", dot: "bg-orange-500" },
  { key: "lost", label: "Lost", dot: "bg-rose-600" },
];

const LOST_REASONS = [
  "Budget / Pricing Issue",
  "Already Have a Vendor",
  "Exam / Academic Schedule Conflict",
  "Timing — Try Next Semester",
  "No Response After Follow-Ups",
  "Syllabus / Course Mismatch",
  "Internal Faculty Handling",
  "Other",
];

const ACTIVITY_META: Record<
  CollegeActivityType,
  { label: string; short: string; badge: string }
> = {
  intro_email: { label: "Intro Email", short: "Intro Mail", badge: "bg-[#E6F2F0] text-[#1D6D66]" },
  followup_email: { label: "Follow-Up Email", short: "F/U Mail", badge: "bg-[#FBF0DF] text-[#9A4A22]" },
  call: { label: "Phone Call", short: "Call", badge: "bg-[#E9F3EA] text-[#174C3C]" },
  whatsapp: { label: "WhatsApp", short: "WA", badge: "bg-[#E9F3EA] text-[#144234]" },
  meeting: { label: "Meeting / Visit", short: "Meeting", badge: "bg-[#FBF4E2] text-[#7A5915]" },
  proposal: { label: "Proposal Sent", short: "Proposal", badge: "bg-[#174C3C]/12 text-[#174C3C]" },
  note: { label: "Internal Note", short: "Note", badge: "bg-[#F0EDE4] text-[#55665D]" },
};

function plusDaysISO(base: string, days: number): string {
  const d = new Date(base + "T00:00:00");
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function CollegesContent() {
  const sp = useSearchParams();
  const initialTab = (sp.get("tab") as CollegeTab) || "pipeline";
  const [tab, setTab] = useState<CollegeTab>(
    ["pipeline", "batches", "financials", "renewals", "planner"].includes(initialTab)
      ? initialTab
      : "pipeline"
  );

  const {
    data,
    activeUser,
    canViewFinancials,
    addCollegeDeal,
    updateCollegeDeal,
    deleteCollegeDeal,
    logCollegeActivity,
    moveCollegeDealStage,
    addCollegeBatch,
    updateCollegeBatch,
    deleteCollegeBatch,
    addYoYRenewal,
    updateYoYRenewal,
    deleteYoYRenewal,
    setRenewalStatus,
    deleteFinancialEntry,
    addCalendarEvent,
  } = useThrive();
  const currency = data.settings.currency;

  const [deptFilter, setDeptFilter] = useState("all");
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [outreachQueue, setOutreachQueue] = useState<"all" | "due" | "needs_email" | "hot">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [pipelineView, setPipelineView] = useState<"board" | "table">("table");
  const [batchesView, setBatchesView] = useState<"cards" | "table">("table");
  const [renewalsView, setRenewalsView] = useState<"cards" | "table">("table");
  const [yoyWindowMode, setYoyWindowMode] = useState<"rolling" | "all">("rolling");

  const [dealModalOpen, setDealModalOpen] = useState(false);
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [yoyModalOpen, setYoyModalOpen] = useState(false);
  const [activityDealId, setActivityDealId] = useState<string | null>(null);
  const [actType, setActType] = useState<CollegeActivityType>("intro_email");
  const [actSummary, setActSummary] = useState("");
  const [actDate, setActDate] = useState(todayISO());
  const [actNextFollowUp, setActNextFollowUp] = useState(plusDaysISO(todayISO(), 3));
  const [ledgerTarget, setLedgerTarget] = useState<{
    id: string;
    label: string;
    type: "payment" | "expense";
  } | null>(null);
  const [historyTarget, setHistoryTarget] = useState<{
    id: string;
    label: string;
  } | null>(null);

  // Full Edit states
  const [editingDeal, setEditingDeal] = useState<CollegeDepartmentDeal | null>(null);
  const [editingBatch, setEditingBatch] = useState<CollegeBatch | null>(null);
  const [editingYoY, setEditingYoY] = useState<YoYCollegeRenewal | null>(null);

  // Reason prompt modal for Lost / Not Interested / Declined
  const [reasonPrompt, setReasonPrompt] = useState<{
    kind: "deal" | "renewal";
    id: string;
    name: string;
    stage: CollegePipelineStage | RenewalStatus;
  } | null>(null);
  const [reasonPreset, setReasonPreset] = useState(LOST_REASONS[0]);
  const [reasonNotes, setReasonNotes] = useState("");
  const [reasonFollowUp, setReasonFollowUp] = useState("");

  // Add Deal form — Strictly outreach essentials (Course/Students/Value only after conversion)
  const [dCollege, setDCollege] = useState("");
  const [dCity, setDCity] = useState("Chennai");
  const [dDept, setDDept] = useState(data.departmentsMaster[0]?.shortCode ?? "CSE");
  const [dContact, setDContact] = useState("");
  const [dRole, setDRole] = useState("HOD / Coordinator");
  const [dEmail, setDEmail] = useState("");
  const [dPhone, setDPhone] = useState("");
  const [dLinkedin, setDLinkedin] = useState("");
  const [dInstagram, setDInstagram] = useState("");
  const [dOtherUrl, setDOtherUrl] = useState("");
  const [dTemp, setDTemp] = useState<"hot" | "warm" | "cold">("warm");
  const [dNext, setDNext] = useState(plusDaysISO(todayISO(), 2));
  const [dNotes, setDNotes] = useState("");

  // Add Batch form
  const [bCollege, setBCollege] = useState("");
  const [bCity, setBCity] = useState("Chennai");
  const [bDept, setBDept] = useState("CSE");
  const [bCourse, setBCourse] = useState(data.coursesMaster[0]?.name ?? "Power BI Mastery");
  const [bTrainer, setBTrainer] = useState("");
  const [bStart, setBStart] = useState("2027-01-10");
  const [bEnd, setBEnd] = useState("2027-01-24");
  const [bStudents, setBStudents] = useState("85");
  const [bSessions, setBSessions] = useState("10");
  const [bAmount, setBAmount] = useState("185000");

  // Add YoY form
  const [yCollege, setYCollege] = useState("");
  const [yCity, setYCity] = useState("Chennai");
  const [yDept, setYDept] = useState("CSE");
  const [yMonth, setYMonth] = useState("1");
  const [yYear, setYYear] = useState("2026");
  const [yCourse, setYCourse] = useState(data.coursesMaster[0]?.name ?? "Power BI Mastery");
  const [yBatches, setYBatches] = useState("1");
  const [yStudents, setYStudents] = useState("100");
  const [yRev, setYRev] = useState("180000");
  const [yProfit, setYProfit] = useState("115000");
  const [yContact, setYContact] = useState("");
  const [yPhone, setYPhone] = useState("");
  const [yNotes, setYNotes] = useState("");

  const today = todayISO();

  const outreachCounts = useMemo(() => {
    const active = data.collegeDeals.filter(
      (d) => !["lost", "not_interested", "completed"].includes(d.stage)
    );
    return {
      due: active.filter((d) => d.nextFollowUpDate && d.nextFollowUpDate <= today).length,
      needsEmail: active.filter(
        (d) => !(d.activities ?? []).some((a) => a.type === "intro_email" || a.type === "followup_email")
      ).length,
      hot: active.filter((d) => d.temperature === "hot").length,
    };
  }, [data.collegeDeals, today]);

  const filteredDeals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.collegeDeals.filter((d) => {
      if (deptFilter !== "all" && d.department !== deptFilter) return false;
      if (stageFilter === "active_only" && ["lost", "not_interested"].includes(d.stage)) {
        return false;
      }
      if (stageFilter !== "all" && stageFilter !== "active_only" && d.stage !== stageFilter) {
        return false;
      }
      if (outreachQueue === "due") {
        if (["lost", "not_interested", "completed"].includes(d.stage)) return false;
        if (!d.nextFollowUpDate || d.nextFollowUpDate > today) return false;
      }
      if (outreachQueue === "needs_email") {
        if (["lost", "not_interested", "completed"].includes(d.stage)) return false;
        if ((d.activities ?? []).some((a) => a.type === "intro_email" || a.type === "followup_email")) {
          return false;
        }
      }
      if (outreachQueue === "hot" && d.temperature !== "hot") return false;
      if (
        q &&
        !`${d.collegeName} ${d.department} ${d.city} ${d.contactName} ${d.email ?? ""} ${d.courseName ?? ""} ${d.notes} ${d.lostReason ?? ""}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [data.collegeDeals, deptFilter, stageFilter, outreachQueue, searchQuery, today]);

  const activityDeal: CollegeDepartmentDeal | undefined = data.collegeDeals.find(
    (d) => d.id === activityDealId
  );

  const batchLedgers = useMemo(
    () =>
      data.collegeBatches.map((b) => ({
        batch: b,
        ledger: computeEntityLedger(b.id, b.totalContractAmount, data.financialEntries),
      })),
    [data.collegeBatches, data.financialEntries]
  );

  const collegeTotals = useMemo(() => {
    const totalContract = batchLedgers.reduce((s, x) => s + x.ledger.totalContract, 0);
    const received = batchLedgers.reduce((s, x) => s + x.ledger.received, 0);
    const expenses = batchLedgers.reduce((s, x) => s + x.ledger.expenses, 0);
    const pending = Math.max(0, totalContract - received);
    const totalProfit = totalContract - expenses;
    const margin = totalContract > 0 ? Math.round((totalProfit / totalContract) * 100) : 0;
    return { totalContract, received, expenses, pending, totalProfit, margin };
  }, [batchLedgers]);

  const yoyList = useMemo(() => {
    if (yoyWindowMode === "all") return data.yoyRenewals;
    return data.yoyRenewals.filter((r) => [12, 1, 2].includes(r.lastYearMonth));
  }, [data.yoyRenewals, yoyWindowMode]);

  const handleDealStageChange = (
    deal: CollegeDepartmentDeal,
    nextStage: CollegePipelineStage
  ) => {
    if (nextStage === "lost" || nextStage === "not_interested") {
      setReasonPreset(deal.lostReason || LOST_REASONS[0]);
      setReasonNotes(deal.notes || "");
      setReasonFollowUp(deal.nextFollowUpDate || "");
      setReasonPrompt({
        kind: "deal",
        id: deal.id,
        name: `${deal.collegeName} (${deal.department})`,
        stage: nextStage,
      });
      return;
    }
    moveCollegeDealStage(deal.id, nextStage);
    toast.success(`Moved ${deal.collegeName} to ${nextStage.replace("_", " ")}`);
  };

  const handleRenewalStageChange = (
    id: string,
    name: string,
    nextStatus: RenewalStatus,
    existingReason?: string,
    existingNotes?: string
  ) => {
    if (nextStatus === "not_interested" || nextStatus === "declined") {
      setReasonPreset(existingReason || LOST_REASONS[0]);
      setReasonNotes(existingNotes || "");
      setReasonFollowUp("");
      setReasonPrompt({ kind: "renewal", id, name, stage: nextStatus });
      return;
    }
    setRenewalStatus(id, nextStatus);
    toast.success("Renewal status updated");
  };

  const handleAddDeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dCollege.trim()) return;
    addCollegeDeal({
      collegeId: `col-${Date.now()}`,
      collegeName: dCollege.trim(),
      city: dCity.trim(),
      department: dDept,
      contactName: dContact.trim() || "HOD / Coordinator",
      contactRole: dRole.trim() || "Department Coordinator",
      email: dEmail.trim() || undefined,
      phone: dPhone.trim() || "+91 —",
      linkedinUrl: dLinkedin.trim() || undefined,
      instagramUrl: dInstagram.trim() || undefined,
      otherUrl: dOtherUrl.trim() || undefined,
      temperature: dTemp,
      stage: "prospect",
      ownerId: activeUser.id,
      nextFollowUpDate: dNext,
      activities: [],
      notes: dNotes.trim(),
    });
    setDCollege("");
    setDContact("");
    setDEmail("");
    setDPhone("");
    setDLinkedin("");
    setDInstagram("");
    setDOtherUrl("");
    setDNotes("");
    setDealModalOpen(false);
    toast.success("College prospect added — ready for outreach!");
  };

  const openActivityHub = (deal: CollegeDepartmentDeal) => {
    setActivityDealId(deal.id);
    const hasIntro = (deal.activities ?? []).some((a) => a.type === "intro_email");
    setActType(hasIntro ? "followup_email" : "intro_email");
    setActSummary("");
    setActDate(todayISO());
    setActNextFollowUp(plusDaysISO(todayISO(), hasIntro ? 4 : 3));
  };

  const handleAddBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bCollege.trim()) return;
    addCollegeBatch({
      collegeId: `col-${Date.now()}`,
      collegeName: bCollege.trim(),
      city: bCity.trim(),
      department: bDept,
      batchCode: `${bCollege.slice(0, 3).toUpperCase()}-${bDept.toUpperCase()}-${Math.floor(10 + Math.random() * 89)}`,
      courseName: bCourse,
      trainerName: bTrainer,
      startDate: bStart,
      endDate: bEnd,
      studentsCount: Number(bStudents) || 0,
      totalSessions: Number(bSessions) || 10,
      completedSessions: 0,
      status: "upcoming",
      totalContractAmount: Number(bAmount) || 0,
    });
    setBCollege("");
    setBatchModalOpen(false);
    toast.success("Batch created");
  };

  const handleAddYoY = (e: React.FormEvent) => {
    e.preventDefault();
    if (!yCollege.trim()) return;
    addYoYRenewal({
      collegeName: yCollege.trim(),
      city: yCity.trim(),
      department: yDept,
      lastYearMonth: Number(yMonth),
      lastYearYear: Number(yYear),
      lastYearCourse: yCourse,
      lastYearBatches: Number(yBatches) || 1,
      lastYearStudents: Number(yStudents) || 0,
      lastYearRevenue: Number(yRev) || 0,
      lastYearProfit: Number(yProfit) || 0,
      contactName: yContact.trim() || "Coordinator",
      phone: yPhone.trim() || "+91 —",
      ownerId: activeUser.id,
      renewalStatus: "not_contacted",
      nextFollowUpDate: todayISO(),
      notes: yNotes.trim(),
    });
    setYCollege("");
    setYContact("");
    setYPhone("");
    setYNotes("");
    setYoyModalOpen(false);
    toast.success("Past-year college added to YoY radar");
  };

  const historyEntries = useMemo(
    () =>
      historyTarget
        ? data.financialEntries.filter((e) => e.entityId === historyTarget.id)
        : [],
    [historyTarget, data.financialEntries]
  );

  return (
    <PageShell>
      <SectionHeader
        accentClass="from-[#268C83] to-[#174C3C]"
        title="Colleges"
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => setBatchModalOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              New Batch
            </Button>
            <Button
              variant="gradient"
              gradientClass="from-[#268C83] to-[#174C3C]"
              size="sm"
              onClick={() => setDealModalOpen(true)}
            >
              <Plus className="h-3.5 w-3.5" />
              New College Deal
            </Button>
          </>
        }
      />

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total Contract"
          value={formatMoney(collegeTotals.totalContract, currency, true)}
          subtext={`${data.collegeBatches.length} batches`}
          accentGradient="from-[#268C83] to-[#174C3C]"
          icon={<Wallet className="h-4 w-4" />}
          restricted={!canViewFinancials}
        />
        <KpiCard
          label="Payment Received"
          value={formatMoney(collegeTotals.received, currency, true)}
          subtext={`Pending ${formatMoney(collegeTotals.pending, currency, true)}`}
          accentGradient="from-[#174C3C] to-[#268C83]"
          icon={<IndianRupee className="h-4 w-4" />}
          restricted={!canViewFinancials}
        />
        <KpiCard
          label="Projected Profit"
          value={formatMoney(collegeTotals.totalProfit, currency, true)}
          subtext={`Expenses ${formatMoney(collegeTotals.expenses, currency, true)}`}
          delta={`${collegeTotals.margin}% margin`}
          accentGradient="from-[#174C3C] to-[#2B7A78]"
          icon={<TrendingUp className="h-4 w-4" />}
          restricted={!canViewFinancials}
        />
        <KpiCard
          label="YoY Renewals (Dec–Feb)"
          value={`${data.yoyRenewals.filter((r) => [12, 1, 2].includes(r.lastYearMonth)).length}`}
          subtext={`${data.yoyRenewals.filter((r) => [12, 1, 2].includes(r.lastYearMonth) && r.renewalStatus === "renewed").length} renewed`}
          delta="Next 2 mo"
          deltaPositive={false}
          accentGradient="from-[#D97745] to-[#D5A642]"
          icon={<Flame className="h-4 w-4" />}
        />
      </div>

      {/* Subtabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <AnimatedTabs<CollegeTab>
          layoutId="college-subtabs"
          accentClass="from-[#268C83] to-[#174C3C]"
          value={tab}
          onChange={setTab}
          options={[
            { value: "pipeline", label: "Sales Pipeline", badge: filteredDeals.length, icon: <Layers className="h-3.5 w-3.5" /> },
            { value: "batches", label: "Batches & Courses", badge: data.collegeBatches.length, icon: <BookOpen className="h-3.5 w-3.5" /> },
            { value: "financials", label: "Payments & Profit", icon: <IndianRupee className="h-3.5 w-3.5" /> },
            { value: "renewals", label: "Follow-Ups (YoY)", badge: yoyList.length, icon: <Flame className="h-3.5 w-3.5" /> },
            { value: "planner", label: "Daily Planner", icon: <CalendarClock className="h-3.5 w-3.5" /> },
          ]}
        />

        {tab === "pipeline" && (
          <ViewToggle
            value={pipelineView}
            onChange={(v) => setPipelineView(v as "board" | "table")}
            options={[
              { value: "table", label: "Table", icon: <Table2 className="h-3.5 w-3.5" /> },
              { value: "board", label: "Board", icon: <LayoutGrid className="h-3.5 w-3.5" /> },
            ]}
          />
        )}
        {tab === "batches" && (
          <ViewToggle
            value={batchesView}
            onChange={(v) => setBatchesView(v as "cards" | "table")}
            options={[
              { value: "table", label: "Table", icon: <Table2 className="h-3.5 w-3.5" /> },
              { value: "cards", label: "Cards", icon: <LayoutGrid className="h-3.5 w-3.5" /> },
            ]}
          />
        )}
        {tab === "renewals" && (
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="xs" onClick={() => setYoyModalOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              Add Past College
            </Button>
            <ViewToggle
              value={renewalsView}
              onChange={(v) => setRenewalsView(v as "cards" | "table")}
              options={[
                { value: "table", label: "Table", icon: <Table2 className="h-3.5 w-3.5" /> },
                { value: "cards", label: "Cards", icon: <LayoutGrid className="h-3.5 w-3.5" /> },
              ]}
            />
          </div>
        )}
      </div>

      {/* 1. SALES PIPELINE — OUTREACH CRM */}
      {tab === "pipeline" && (
        <div className="space-y-4">
          {/* Marketing Manager Quick Queue Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { k: "all", label: "All", count: data.collegeDeals.length },
                { k: "due", label: "Due Today / Overdue", count: outreachCounts.due, tone: "bg-[#FBF0DF] text-[#9A4A22]" },
                { k: "needs_email", label: "Needs Email", count: outreachCounts.needsEmail, tone: "bg-[#E6F2F0] text-[#1D6D66]" },
                { k: "hot", label: "Hot Leads", count: outreachCounts.hot, tone: "bg-[#F8ECEC] text-[#944444]" },
              ] as const
            ).map((pill) => {
              const active = outreachQueue === pill.k;
              return (
                <button
                  key={pill.k}
                  type="button"
                  onClick={() => setOutreachQueue(pill.k)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-all",
                    active
                      ? "border-[#174C3C] bg-[#174C3C] text-white shadow-xs"
                      : "border-[#E8E5DA] bg-white text-[#55665D] hover:border-[#CFC9B8] hover:text-[#1E2C27]"
                  )}
                >
                  {pill.label}
                  <span
                    className={cn(
                      "tabular rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none",
                      active ? "bg-white/20 text-white" : pill.k === "all" ? "bg-[#F0EDE4] text-[#55665D]" : pill.tone
                    )}
                  >
                    {pill.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter college, dept, email, contact..."
                className="pl-9 text-xs"
              />
            </div>
            <Select
              className="w-auto min-w-[175px] text-xs"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
            >
              <option value="all">All Departments</option>
              {data.departmentsMaster.map((d) => (
                <option key={d.id} value={d.shortCode}>
                  {d.shortCode} — {d.name}
                </option>
              ))}
            </Select>
            <Select
              className="w-auto min-w-[160px] text-xs"
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
            >
              <option value="all">All Stages</option>
              <option value="active_only">Active Only</option>
              {STAGES.map((st) => (
                <option key={st.key} value={st.key}>{st.label}</option>
              ))}
            </Select>
          </div>

          {pipelineView === "table" ? (
            <GlassCard className="overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px] text-left">
                  <thead className="border-b border-slate-900/[0.06] bg-slate-50/70 text-[11px] font-semibold tracking-[0.04em] text-slate-500 uppercase">
                    <tr>
                      <th className="px-5 py-3">College &amp; Dept</th>
                      <th className="px-3 py-3">Decision Maker</th>
                      <th className="px-3 py-3">Outreach Status</th>
                      <th className="px-3 py-3">Stage</th>
                      <th className="px-3 py-3">Next Follow-Up</th>
                      <th className="px-3 py-3">Course / Est.</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/[0.05] text-[13px]">
                    {filteredDeals.map((deal) => {
                      const owner = data.team.find((m) => m.id === deal.ownerId);
                      const isNeg = deal.stage === "lost" || deal.stage === "not_interested";
                      const acts = deal.activities ?? [];
                      const introCount = acts.filter((a) => a.type === "intro_email").length;
                      const fuCount = acts.filter((a) => a.type === "followup_email").length;
                      const callCount = acts.filter((a) => a.type === "call").length;
                      const waCount = acts.filter((a) => a.type === "whatsapp").length;
                      const isDueToday = deal.nextFollowUpDate === today && !["lost", "not_interested", "completed"].includes(deal.stage);
                      const isOverdue = Boolean(deal.nextFollowUpDate) && deal.nextFollowUpDate < today && !["lost", "not_interested", "completed"].includes(deal.stage);

                      return (
                        <tr
                          key={deal.id}
                          className={cn(
                            "transition-colors hover:bg-[#F7F5EF]/80",
                            isNeg && "bg-[#F8ECEC]/45"
                          )}
                        >
                          <td className="px-5 py-3.5">
                            <div className="flex items-start gap-2">
                              <span
                                title={`Priority: ${deal.temperature ?? "warm"}`}
                                className={cn(
                                  "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                                  deal.temperature === "hot"
                                    ? "bg-[#D97745]"
                                    : deal.temperature === "cold"
                                    ? "bg-[#93A098]"
                                    : "bg-[#D5A642]"
                                )}
                              />
                              <div>
                                <button
                                  type="button"
                                  onClick={() => openActivityHub(deal)}
                                  className="cursor-pointer text-left font-semibold text-[#1E2C27] hover:text-[#174C3C]"
                                >
                                  {deal.collegeName}
                                </button>
                                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                  <Badge className="bg-[#E6F2F0] text-[#1D6D66]">{deal.department}</Badge>
                                  <span className="text-[11px] text-[#75847B]">{deal.city}</span>
                                </div>
                                {isNeg && deal.lostReason && (
                                  <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-[#F8ECEC] px-1.5 py-0.5 text-[10px] font-semibold text-[#944444]">
                                    <AlertCircle className="h-3 w-3" />
                                    {deal.lostReason}
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3.5">
                            <p className="text-[12.5px] font-semibold text-[#1E2C27]">{deal.contactName}</p>
                            {deal.email && (
                              <a
                                href={`mailto:${deal.email}`}
                                className="block max-w-[190px] truncate text-[11px] text-[#268C83] hover:underline"
                              >
                                {deal.email}
                              </a>
                            )}
                            <p className="tabular text-[11px] text-[#75847B]">{deal.phone}</p>
                            {(deal.linkedinUrl || deal.instagramUrl || deal.otherUrl) && (
                              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                {deal.linkedinUrl && (
                                  <a
                                    href={deal.linkedinUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-0.5 rounded bg-[#E6F2F0] px-1.5 py-0.5 text-[10px] font-semibold text-[#1D6D66] hover:underline"
                                  >
                                    LinkedIn <ExternalLink className="h-2.5 w-2.5" />
                                  </a>
                                )}
                                {deal.instagramUrl && (
                                  <a
                                    href={deal.instagramUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-0.5 rounded bg-[#FBF0DF] px-1.5 py-0.5 text-[10px] font-semibold text-[#9A4A22] hover:underline"
                                  >
                                    Instagram <ExternalLink className="h-2.5 w-2.5" />
                                  </a>
                                )}
                                {deal.otherUrl && (
                                  <a
                                    href={deal.otherUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-0.5 rounded bg-[#F0EDE4] px-1.5 py-0.5 text-[10px] font-semibold text-[#55665D] hover:underline"
                                  >
                                    Link <Link2 className="h-2.5 w-2.5" />
                                  </a>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="px-3 py-3.5">
                            <div className="flex flex-wrap items-center gap-1">
                              {introCount > 0 ? (
                                <Badge className="bg-[#E6F2F0] text-[#1D6D66]">
                                  <Mail className="h-3 w-3" /> Intro ✓
                                </Badge>
                              ) : (
                                <Badge className="bg-[#F0EDE4] text-[#75847B]">No email yet</Badge>
                              )}
                              {fuCount > 0 && (
                                <Badge className="bg-[#FBF0DF] text-[#9A4A22]">F/U #{fuCount}</Badge>
                              )}
                              {callCount > 0 && (
                                <Badge className="bg-[#E9F3EA] text-[#174C3C]">Call {callCount}</Badge>
                              )}
                              {waCount > 0 && (
                                <Badge className="bg-[#E9F3EA] text-[#144234]">WA {waCount}</Badge>
                              )}
                            </div>
                            {deal.lastContactedDate && (
                              <p className="tabular mt-1 text-[10.5px] text-[#75847B]">
                                Last: {formatShortDate(deal.lastContactedDate)}
                              </p>
                            )}
                          </td>
                          <td className="px-3 py-3.5">
                            <Select
                              className="w-36 py-1.5 text-[12px]"
                              value={deal.stage}
                              onChange={(e) =>
                                handleDealStageChange(deal, e.target.value as CollegePipelineStage)
                              }
                            >
                              {STAGES.map((opt) => (
                                <option key={opt.key} value={opt.key}>{opt.label}</option>
                              ))}
                            </Select>
                          </td>
                          <td className="tabular px-3 py-3.5 text-[12px]">
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-semibold",
                                isOverdue
                                  ? "bg-[#F8ECEC] text-[#944444]"
                                  : isDueToday
                                  ? "bg-[#FBF0DF] text-[#9A4A22]"
                                  : "text-[#55665D]"
                              )}
                            >
                              <Clock className="h-3 w-3" />
                              {isDueToday ? "Today" : isOverdue ? `Overdue (${formatShortDate(deal.nextFollowUpDate)})` : formatShortDate(deal.nextFollowUpDate)}
                            </span>
                          </td>
                          <td className="px-3 py-3.5">
                            {deal.courseName || deal.expectedStudents || deal.expectedValue ? (
                              <div>
                                <p className="text-[12px] font-medium text-[#1E2C27]">
                                  {deal.courseName || "Course TBD"}
                                </p>
                                <p className="tabular text-[11px] text-[#75847B]">
                                  {deal.expectedStudents ? `${deal.expectedStudents} students` : ""}
                                  {deal.expectedStudents && canViewFinancials && deal.expectedValue ? " • " : ""}
                                  {canViewFinancials && deal.expectedValue ? (
                                    <span className="font-semibold text-[#174C3C]">
                                      {formatMoney(deal.expectedValue, currency, true)}
                                    </span>
                                  ) : null}
                                </p>
                              </div>
                            ) : (
                              <span className="rounded-md bg-[#F0EDE4] px-2 py-0.5 text-[11px] font-medium text-[#75847B]">
                                TBD
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <Button
                                size="xs"
                                variant="primary"
                                onClick={() => openActivityHub(deal)}
                              >
                                <Send className="h-3 w-3" />
                                Activity
                              </Button>
                              <button
                                type="button"
                                onClick={() => setEditingDeal({ ...deal })}
                                className="inline-flex cursor-pointer items-center rounded-lg border border-[#E8E5DA] bg-white p-1.5 text-[#55665D] transition-colors hover:border-[#174C3C] hover:text-[#174C3C]"
                                title="Edit all fields"
                                aria-label="Edit deal"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              {owner && (
                                <Avatar
                                  initials={owner.avatarInitials}
                                  color={owner.avatarColor}
                                  size="xs"
                                  title={owner.name}
                                />
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {filteredDeals.length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-10 text-center text-xs text-slate-500">
                          No college departments match your filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          ) : (
            <div className="flex gap-3.5 overflow-x-auto pb-4">
              {STAGES.map((st) => {
                const stageDeals = filteredDeals.filter((d) => d.stage === st.key);
                return (
                  <div key={st.key} className="glass-subtle w-[268px] shrink-0 rounded-2xl p-3">
                    <div className="mb-3 flex items-center justify-between px-1">
                      <div className="flex items-center gap-2">
                        <span className={cn("h-2 w-2 rounded-full", st.dot)} />
                        <span className="text-[11px] font-semibold tracking-[0.04em] text-slate-700 uppercase">
                          {st.label}
                        </span>
                      </div>
                      <span className="tabular rounded-md bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-900/[0.06]">
                        {stageDeals.length}
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {stageDeals.map((deal) => {
                        const owner = data.team.find((m) => m.id === deal.ownerId);
                        return (
                          <div
                            key={deal.id}
                            className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-[0_1px_2px_rgba(23,44,39,0.03)] transition-all hover:shadow-md"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <Badge className="bg-blue-500/10 text-blue-700">{deal.department}</Badge>
                              <button
                                type="button"
                                onClick={() => setEditingDeal({ ...deal })}
                                className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-indigo-700"
                                aria-label="Edit deal"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <p
                              onClick={() => openActivityHub(deal)}
                              className="mt-2 cursor-pointer text-[13px] font-semibold leading-snug text-slate-950 hover:text-indigo-700"
                            >
                              {deal.collegeName}
                            </p>
                            <p className="mt-0.5 text-[12px] font-medium text-[#268C83]">
                              {deal.courseName || "Course TBD (Outreach Phase)"}
                            </p>
                            <p className="mt-1 text-[11.5px] text-slate-500">
                              {deal.contactName}
                              {deal.expectedStudents ? ` • ${deal.expectedStudents} students` : ""}
                            </p>
                            {canViewFinancials && deal.expectedValue ? (
                              <p className="tabular mt-1.5 text-[13px] font-semibold text-emerald-700">
                                {formatMoney(deal.expectedValue, currency)}
                              </p>
                            ) : null}
                            <div className="mt-3 space-y-2 border-t border-slate-100 pt-2.5">
                              {(deal.stage === "lost" || deal.stage === "not_interested") && deal.lostReason && (
                                <div className="rounded-lg bg-rose-500/10 px-2 py-1 text-[10.5px] font-medium text-rose-700">
                                  {deal.lostReason}
                                </div>
                              )}
                              <Select
                                className="py-1.5 text-[11.5px]"
                                value={deal.stage}
                                onChange={(e) =>
                                  handleDealStageChange(deal, e.target.value as CollegePipelineStage)
                                }
                              >
                                {STAGES.map((opt) => (
                                  <option key={opt.key} value={opt.key}>{opt.label}</option>
                                ))}
                              </Select>
                              <div className="flex items-center justify-between text-[11px] text-slate-500">
                                <span className="tabular inline-flex items-center gap-1">
                                  <Clock className="h-3 w-3 text-slate-400" />
                                  {formatShortDate(deal.nextFollowUpDate)}
                                </span>
                                {owner && (
                                  <Avatar initials={owner.avatarInitials} color={owner.avatarColor} size="xs" title={owner.name} />
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      {stageDeals.length === 0 && (
                        <div className="rounded-xl border border-dashed border-slate-300 py-6 text-center text-[11px] text-slate-400">
                          No deals
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 2. BATCHES & COURSES */}
      {tab === "batches" &&
        (batchesView === "table" ? (
          <GlassCard className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">
                <thead className="border-b border-slate-900/[0.06] bg-slate-50/70 text-[11px] font-semibold tracking-[0.04em] text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3">Batch &amp; College</th>
                    <th className="px-3 py-3">Dept</th>
                    <th className="px-3 py-3">Course &amp; Trainer</th>
                    <th className="px-3 py-3">Dates</th>
                    <th className="px-3 py-3 w-36">Progress</th>
                    <th className="px-3 py-3">Status</th>
                    {canViewFinancials && <th className="px-3 py-3 text-right">Profit</th>}
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/[0.05] text-[13px]">
                  {batchLedgers.map(({ batch: b, ledger }) => {
                    const pct = Math.round((b.completedSessions / Math.max(1, b.totalSessions)) * 100);
                    return (
                      <tr key={b.id} className="hover:bg-indigo-500/[0.025]">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-slate-950">{b.collegeName}</p>
                          <p className="font-mono text-[11px] text-slate-400">
                            {b.batchCode} • {b.studentsCount} students
                          </p>
                        </td>
                        <td className="px-3 py-3.5">
                          <Badge className="bg-blue-500/10 text-blue-700">{b.department}</Badge>
                        </td>
                        <td className="px-3 py-3.5">
                          <p className="text-[12.5px] font-medium text-slate-800">{b.courseName}</p>
                          <p className="text-[11px] text-slate-500">{b.trainerName}</p>
                        </td>
                        <td className="tabular px-3 py-3.5 text-[12px] text-slate-600">
                          {formatShortDate(b.startDate)} – {formatShortDate(b.endDate)}
                        </td>
                        <td className="px-3 py-3.5">
                          <div className="mb-1 flex justify-between text-[11px] font-medium">
                            <span className="tabular text-slate-600">{b.completedSessions}/{b.totalSessions}</span>
                            <span className="tabular text-blue-700">{pct}%</span>
                          </div>
                          <ProgressBar value={pct} gradientClass="from-[#268C83] to-[#174C3C]" />
                        </td>
                        <td className="px-3 py-3.5">
                          <Badge
                            className={cn(
                              "capitalize",
                              b.status === "completed"
                                ? "bg-emerald-500/12 text-emerald-700"
                                : b.status === "ongoing"
                                ? "bg-blue-500/12 text-blue-700"
                                : "bg-amber-500/14 text-amber-800"
                            )}
                          >
                            {b.status}
                          </Badge>
                        </td>
                        {canViewFinancials && (
                          <td className="tabular px-3 py-3.5 text-right font-semibold text-indigo-700">
                            {formatMoney(ledger.projectedProfit, currency, true)}
                          </td>
                        )}
                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              size="xs"
                              variant="secondary"
                              disabled={b.completedSessions >= b.totalSessions}
                              onClick={() => {
                                const next = b.completedSessions + 1;
                                updateCollegeBatch(b.id, {
                                  completedSessions: next,
                                  status: next >= b.totalSessions ? "completed" : "ongoing",
                                });
                                toast.success(`Logged session ${next}/${b.totalSessions}`);
                              }}
                            >
                              +1
                            </Button>
                            <button
                              type="button"
                              onClick={() => setEditingBatch({ ...b })}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:border-indigo-300 hover:text-indigo-700"
                            >
                              <Pencil className="h-3 w-3" />
                              Edit
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </GlassCard>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {batchLedgers.map(({ batch: b, ledger }) => {
              const pct = Math.round((b.completedSessions / Math.max(1, b.totalSessions)) * 100);
              return (
                <GlassCard key={b.id} className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge className="bg-blue-500/10 text-blue-700">{b.department}</Badge>
                        <Badge className="bg-slate-100 font-mono text-slate-600">{b.batchCode}</Badge>
                        <Badge className="bg-amber-500/14 text-amber-800 capitalize">{b.status}</Badge>
                      </div>
                      <h3 className="mt-2 text-[15px] font-semibold text-slate-950">{b.collegeName}</h3>
                      <p className="text-[12px] text-slate-500">
                        {b.courseName} • {b.trainerName} • {b.studentsCount} students
                      </p>
                    </div>
                    <Button size="xs" variant="secondary" onClick={() => setEditingBatch({ ...b })}>
                      <Pencil className="h-3 w-3" />
                      Edit
                    </Button>
                  </div>
                  <div>
                    <div className="mb-1.5 flex items-center justify-between text-[12px] font-medium">
                      <span className="text-slate-600">Sessions ({b.completedSessions}/{b.totalSessions})</span>
                      <span className="tabular text-blue-700">{pct}%</span>
                    </div>
                    <ProgressBar value={pct} gradientClass="from-[#268C83] to-[#174C3C]" />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    {canViewFinancials ? (
                      <div className="flex flex-wrap items-center gap-3 text-[12px]">
                        <span className="tabular font-semibold text-slate-800">{formatMoney(ledger.totalContract, currency, true)}</span>
                        <span className="tabular font-semibold text-emerald-700">Profit {formatMoney(ledger.projectedProfit, currency, true)}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">Restricted</span>
                    )}
                    <Button
                      size="xs"
                      variant="secondary"
                      disabled={b.completedSessions >= b.totalSessions}
                      onClick={() => {
                        const next = b.completedSessions + 1;
                        updateCollegeBatch(b.id, {
                          completedSessions: next,
                          status: next >= b.totalSessions ? "completed" : "ongoing",
                        });
                        toast.success(`Logged session ${next}/${b.totalSessions}`);
                      }}
                    >
                      +1 Session
                    </Button>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        ))}

      {/* 3. PAYMENTS & PROFIT */}
      {tab === "financials" &&
        (canViewFinancials ? (
          <GlassCard className="overflow-hidden p-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/[0.06] px-5 py-4">
              <h3 className="text-[15px] font-semibold text-slate-950">Batch Ledger</h3>
              <Badge className="bg-emerald-500/12 font-semibold text-emerald-700">
                Total Profit: {formatMoney(collegeTotals.totalProfit, currency)} ({collegeTotals.margin}%)
              </Badge>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left">
                <thead className="border-b border-slate-900/[0.06] bg-slate-50/70 text-[11px] font-semibold tracking-[0.04em] text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3">College / Batch</th>
                    <th className="px-3 py-3 text-right">Total</th>
                    <th className="px-3 py-3 text-right">Received</th>
                    <th className="px-3 py-3 text-right">Pending</th>
                    <th className="px-3 py-3 text-right">Expenses</th>
                    <th className="px-3 py-3 text-right">Profit</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/[0.05] text-[13px]">
                  {batchLedgers.map(({ batch, ledger }) => (
                    <tr key={batch.id} className="hover:bg-indigo-500/[0.025]">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-950">
                          {batch.collegeName} ({batch.department})
                        </p>
                        <p className="font-mono text-[11px] text-slate-400">
                          {batch.batchCode} • {batch.courseName}
                        </p>
                      </td>
                      <td className="tabular px-3 py-3.5 text-right font-semibold text-slate-900">
                        {formatMoney(ledger.totalContract, currency)}
                      </td>
                      <td className="tabular px-3 py-3.5 text-right font-semibold text-emerald-700">
                        {formatMoney(ledger.received, currency)}
                      </td>
                      <td className="tabular px-3 py-3.5 text-right font-semibold text-amber-700">
                        {formatMoney(ledger.pending, currency)}
                      </td>
                      <td className="tabular px-3 py-3.5 text-right text-rose-600">
                        {formatMoney(ledger.expenses, currency)}
                      </td>
                      <td className="tabular px-3 py-3.5 text-right">
                        <p className="font-semibold text-indigo-700">
                          {formatMoney(ledger.projectedProfit, currency)}
                        </p>
                        <p className="text-[11px] text-slate-500">{ledger.marginPct}%</p>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex gap-1.5">
                          <Button
                            size="xs"
                            variant="gradient"
                            gradientClass="from-[#174C3C] to-[#268C83]"
                            onClick={() =>
                              setLedgerTarget({ id: batch.id, label: `${batch.collegeName} (${batch.batchCode})`, type: "payment" })
                            }
                          >
                            + Pay
                          </Button>
                          <Button
                            size="xs"
                            variant="secondary"
                            onClick={() =>
                              setLedgerTarget({ id: batch.id, label: `${batch.collegeName} (${batch.batchCode})`, type: "expense" })
                            }
                          >
                            − Exp
                          </Button>
                          <Button
                            size="xs"
                            variant="secondary"
                            onClick={() =>
                              setHistoryTarget({ id: batch.id, label: `${batch.collegeName} (${batch.batchCode})` })
                            }
                            title="View & delete ledger entries"
                          >
                            <History className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        ) : (
          <GlassCard className="py-12 text-center">
            <GraduationCap className="mx-auto h-9 w-9 text-slate-400" />
            <h3 className="mt-3 text-sm font-semibold text-slate-800">Financial Ledger Restricted</h3>
          </GlassCard>
        ))}

      {/* 4. YOY RENEWAL RADAR */}
      {tab === "renewals" && (
        <div className="space-y-4">
          <GlassCard className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#D97745] to-[#D5A642] text-white shadow-sm">
                <Flame className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-[14px] font-semibold text-slate-950">YoY Renewal Radar</h3>
                <p className="text-[12px] text-slate-500">Dec &rsquo;25 – Feb &rsquo;26 colleges</p>
              </div>
            </div>
            <div className="glass-subtle inline-flex rounded-xl p-1">
              <button
                type="button"
                onClick={() => setYoyWindowMode("rolling")}
                className={cn(
                  "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
                  yoyWindowMode === "rolling" ? "bg-white text-slate-950 shadow-xs ring-1 ring-slate-200" : "text-slate-500"
                )}
              >
                Dec–Feb Window
              </button>
              <button
                type="button"
                onClick={() => setYoyWindowMode("all")}
                className={cn(
                  "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
                  yoyWindowMode === "all" ? "bg-white text-slate-950 shadow-xs ring-1 ring-slate-200" : "text-slate-500"
                )}
              >
                All Months
              </button>
            </div>
          </GlassCard>

          {renewalsView === "table" ? (
            <GlassCard className="overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[940px] text-left">
                  <thead className="border-b border-slate-900/[0.06] bg-slate-50/70 text-[11px] font-semibold tracking-[0.04em] text-slate-500 uppercase">
                    <tr>
                      <th className="px-5 py-3">Last Year</th>
                      <th className="px-3 py-3">College &amp; Dept</th>
                      <th className="px-3 py-3">Course / Batch</th>
                      <th className="px-3 py-3">Contact</th>
                      {canViewFinancials && (
                        <>
                          <th className="px-3 py-3 text-right">LY Revenue</th>
                          <th className="px-3 py-3 text-right">LY Profit</th>
                        </>
                      )}
                      <th className="px-3 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/[0.05] text-[13px]">
                    {yoyList.map((r) => (
                      <tr key={r.id} className="hover:bg-amber-500/[0.03]">
                        <td className="px-5 py-3.5">
                          <Badge className="tabular bg-amber-500/14 font-semibold text-amber-800">
                            {MONTH_SHORT[r.lastYearMonth - 1]} &rsquo;{String(r.lastYearYear).slice(-2)}
                          </Badge>
                        </td>
                        <td className="cursor-pointer px-3 py-3.5" onClick={() => setEditingYoY({ ...r })}>
                          <p className="font-semibold text-slate-950 hover:text-indigo-700">{r.collegeName}</p>
                          <p className="text-[11.5px] text-slate-500">{r.department} • {r.city}</p>
                        </td>
                        <td className="px-3 py-3.5">
                          <p className="text-[12.5px] font-medium text-slate-800">{r.lastYearCourse}</p>
                          <p className="tabular text-[11px] text-slate-500">
                            {r.lastYearBatches} batch • {r.lastYearStudents} students
                          </p>
                        </td>
                        <td className="px-3 py-3.5">
                          <p className="text-[12.5px] font-medium text-slate-800">{r.contactName}</p>
                          <p className="tabular text-[11px] text-slate-400">{r.phone}</p>
                        </td>
                        {canViewFinancials && (
                          <>
                            <td className="tabular px-3 py-3.5 text-right font-semibold text-slate-900">
                              {formatMoney(r.lastYearRevenue, currency)}
                            </td>
                            <td className="tabular px-3 py-3.5 text-right font-semibold text-emerald-700">
                              {formatMoney(r.lastYearProfit, currency)}
                            </td>
                          </>
                        )}
                        <td className="px-3 py-3.5">
                          <Select
                            className="w-40 py-1.5 text-[12px]"
                            value={r.renewalStatus}
                            onChange={(e) =>
                              handleRenewalStageChange(
                                r.id,
                                `${r.collegeName} (${r.department})`,
                                e.target.value as RenewalStatus,
                                r.lostReason,
                                r.notes
                              )
                            }
                          >
                            <option value="not_contacted">Not Contacted</option>
                            <option value="reached_out">Reached Out</option>
                            <option value="proposal_sent">Proposal Sent</option>
                            <option value="renewed">Renewed ✓</option>
                            <option value="not_interested">Not Interested</option>
                            <option value="declined">Declined / Lost</option>
                          </Select>
                          {r.lostReason && (
                            <p className="mt-1 text-[10.5px] font-medium text-rose-700">{r.lostReason}</p>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingYoY({ ...r })}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-medium text-slate-700 hover:border-indigo-300"
                            >
                              <Pencil className="h-3 w-3" />
                              Edit
                            </button>
                            <Button
                              size="xs"
                              variant="secondary"
                              onClick={() => {
                                addCalendarEvent({
                                  title: `YoY Renewal Call: ${r.collegeName} (${r.department})`,
                                  type: "follow_up",
                                  segment: "colleges",
                                  date: todayISO(),
                                  startHour: 11.5,
                                  durationHours: 0.5,
                                  assigneeId: r.ownerId,
                                  description: `${r.contactName} (${r.phone}) • Last year ${r.lastYearCourse}`,
                                });
                                toast.success("Call scheduled on Today's Calendar");
                              }}
                              title="Schedule Call"
                            >
                              <CalendarPlus className="h-3.5 w-3.5 text-blue-700" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {yoyList.map((r) => {
                const owner = data.team.find((m) => m.id === r.ownerId);
                return (
                  <GlassCard key={r.id} className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge className="tabular bg-amber-500/14 font-semibold text-amber-800">
                            {MONTH_SHORT[r.lastYearMonth - 1]} {r.lastYearYear}
                          </Badge>
                          <Badge className="bg-blue-500/10 text-blue-700">{r.department}</Badge>
                        </div>
                        <h4 className="mt-2 text-[15px] font-semibold text-slate-950">{r.collegeName}</h4>
                        <p className="text-[12px] text-slate-500">
                          {r.city} • {r.lastYearCourse} • {r.lastYearStudents} students
                        </p>
                      </div>
                      <Button size="xs" variant="secondary" onClick={() => setEditingYoY({ ...r })}>
                        <Pencil className="h-3 w-3" /> Edit
                      </Button>
                    </div>
                    <p className="rounded-xl bg-slate-50 px-3 py-2 text-[12px] text-slate-600">{r.notes}</p>
                    <div className="flex items-center justify-between text-[12px] text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        {r.contactName} • <span className="tabular">{r.phone}</span>
                      </span>
                      {owner && <Avatar initials={owner.avatarInitials} color={owner.avatarColor} size="xs" />}
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 5. DAILY PLANNER */}
      {tab === "planner" && (
        <SegmentDailyPlanner
          segment="colleges"
          title="Colleges Daily Planner"
          accentGradient="from-[#268C83] to-[#174C3C]"
        />
      )}

      {/* ===== FULL EDIT DEAL MODAL (ALL FIELDS + DELETE) ===== */}
      <GlassModal
        open={Boolean(editingDeal)}
        onClose={() => setEditingDeal(null)}
        title="Edit College Deal"
        maxWidth="max-w-[95vw] sm:max-w-[80vw]"
      >
        {editingDeal && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateCollegeDeal(editingDeal.id, {
                ...editingDeal,
                expectedValue: Number(editingDeal.expectedValue) || 0,
                expectedStudents: Number(editingDeal.expectedStudents) || 0,
              });
              toast.success("College deal updated");
              setEditingDeal(null);
            }}
            className="space-y-4"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="College Name">
                <Input
                  value={editingDeal.collegeName}
                  onChange={(e) => setEditingDeal({ ...editingDeal, collegeName: e.target.value })}
                  required
                />
              </Field>
              <Field label="City">
                <Input
                  value={editingDeal.city}
                  onChange={(e) => setEditingDeal({ ...editingDeal, city: e.target.value })}
                />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Department">
                <Select
                  value={editingDeal.department}
                  onChange={(e) => setEditingDeal({ ...editingDeal, department: e.target.value })}
                >
                  {data.departmentsMaster.map((d) => (
                    <option key={d.id} value={d.shortCode}>{d.shortCode}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Owner">
                <Select
                  value={editingDeal.ownerId}
                  onChange={(e) => setEditingDeal({ ...editingDeal, ownerId: e.target.value })}
                >
                  {data.team.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Priority">
                <Select
                  value={editingDeal.temperature ?? "warm"}
                  onChange={(e) => setEditingDeal({ ...editingDeal, temperature: e.target.value as "hot" | "warm" | "cold" })}
                >
                  <option value="hot">Hot</option>
                  <option value="warm">Warm</option>
                  <option value="cold">Cold</option>
                </Select>
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Contact Name">
                <Input
                  value={editingDeal.contactName}
                  onChange={(e) => setEditingDeal({ ...editingDeal, contactName: e.target.value })}
                />
              </Field>
              <Field label="Role">
                <Input
                  value={editingDeal.contactRole}
                  onChange={(e) => setEditingDeal({ ...editingDeal, contactRole: e.target.value })}
                />
              </Field>
              <Field label="Phone">
                <Input
                  value={editingDeal.phone}
                  onChange={(e) => setEditingDeal({ ...editingDeal, phone: e.target.value })}
                />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Email">
                <Input
                  type="email"
                  value={editingDeal.email ?? ""}
                  onChange={(e) => setEditingDeal({ ...editingDeal, email: e.target.value || undefined })}
                />
              </Field>
              <Field label="Stage">
                <Select
                  value={editingDeal.stage}
                  onChange={(e) => setEditingDeal({ ...editingDeal, stage: e.target.value as CollegePipelineStage })}
                >
                  {STAGES.map((st) => (
                    <option key={st.key} value={st.key}>{st.label}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Follow-Up">
                <Input
                  type="date"
                  value={editingDeal.nextFollowUpDate}
                  onChange={(e) => setEditingDeal({ ...editingDeal, nextFollowUpDate: e.target.value })}
                />
              </Field>
            </div>

            {/* Social & Profile Links */}
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="LinkedIn URL">
                <Input
                  type="url"
                  placeholder="https://linkedin.com/in/..."
                  value={editingDeal.linkedinUrl ?? ""}
                  onChange={(e) => setEditingDeal({ ...editingDeal, linkedinUrl: e.target.value || undefined })}
                />
              </Field>
              <Field label="Instagram URL">
                <Input
                  type="url"
                  placeholder="https://instagram.com/..."
                  value={editingDeal.instagramUrl ?? ""}
                  onChange={(e) => setEditingDeal({ ...editingDeal, instagramUrl: e.target.value || undefined })}
                />
              </Field>
              <Field label="Other Link">
                <Input
                  type="url"
                  placeholder="College profile / website"
                  value={editingDeal.otherUrl ?? ""}
                  onChange={(e) => setEditingDeal({ ...editingDeal, otherUrl: e.target.value || undefined })}
                />
              </Field>
            </div>
            {(editingDeal.stage === "lost" || editingDeal.stage === "not_interested") && (
              <Field label="Reason (Lost / Not Interested)">
                <Select
                  value={editingDeal.lostReason || LOST_REASONS[0]}
                  onChange={(e) => setEditingDeal({ ...editingDeal, lostReason: e.target.value })}
                >
                  {LOST_REASONS.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </Select>
              </Field>
            )}
            <Field label="Notes">
              <Textarea
                rows={3}
                value={editingDeal.notes}
                onChange={(e) => setEditingDeal({ ...editingDeal, notes: e.target.value })}
              />
            </Field>
            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => {
                  deleteCollegeDeal(editingDeal.id);
                  setEditingDeal(null);
                  toast.info("College deal deleted");
                }}
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </Button>
              <div className="flex gap-2">
                <Button type="button" variant="secondary" onClick={() => setEditingDeal(null)}>Cancel</Button>
                <Button type="submit">Save Changes</Button>
              </div>
            </div>
          </form>
        )}
      </GlassModal>

      {/* ===== FULL EDIT BATCH MODAL ===== */}
      <GlassModal
        open={Boolean(editingBatch)}
        onClose={() => setEditingBatch(null)}
        title="Edit Training Batch"
        maxWidth="max-w-[95vw] sm:max-w-[80vw]"
      >
        {editingBatch && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateCollegeBatch(editingBatch.id, editingBatch);
              toast.success("Batch updated");
              setEditingBatch(null);
            }}
            className="space-y-4"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="College Name">
                <Input value={editingBatch.collegeName} onChange={(e) => setEditingBatch({ ...editingBatch, collegeName: e.target.value })} required />
              </Field>
              <Field label="Batch Code">
                <Input value={editingBatch.batchCode} onChange={(e) => setEditingBatch({ ...editingBatch, batchCode: e.target.value })} />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="City">
                <Input value={editingBatch.city} onChange={(e) => setEditingBatch({ ...editingBatch, city: e.target.value })} />
              </Field>
              <Field label="Department">
                <Select value={editingBatch.department} onChange={(e) => setEditingBatch({ ...editingBatch, department: e.target.value })}>
                  {data.departmentsMaster.map((d) => <option key={d.id} value={d.shortCode}>{d.shortCode}</option>)}
                </Select>
              </Field>
              <Field label="Course">
                <Select value={editingBatch.courseName} onChange={(e) => setEditingBatch({ ...editingBatch, courseName: e.target.value })}>
                  {data.coursesMaster.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                </Select>
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Trainer">
                <Input value={editingBatch.trainerName} onChange={(e) => setEditingBatch({ ...editingBatch, trainerName: e.target.value })} />
              </Field>
              <Field label="Start Date">
                <Input type="date" value={editingBatch.startDate} onChange={(e) => setEditingBatch({ ...editingBatch, startDate: e.target.value })} />
              </Field>
              <Field label="End Date">
                <Input type="date" value={editingBatch.endDate} onChange={(e) => setEditingBatch({ ...editingBatch, endDate: e.target.value })} />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-4">
              <Field label="Students">
                <Input type="number" value={editingBatch.studentsCount} onChange={(e) => setEditingBatch({ ...editingBatch, studentsCount: Number(e.target.value) })} />
              </Field>
              <Field label="Completed">
                <Input type="number" value={editingBatch.completedSessions} onChange={(e) => setEditingBatch({ ...editingBatch, completedSessions: Number(e.target.value) })} />
              </Field>
              <Field label="Total Sessions">
                <Input type="number" value={editingBatch.totalSessions} onChange={(e) => setEditingBatch({ ...editingBatch, totalSessions: Number(e.target.value) })} />
              </Field>
              <Field label="Status">
                <Select value={editingBatch.status} onChange={(e) => setEditingBatch({ ...editingBatch, status: e.target.value as CollegeBatch["status"] })}>
                  <option value="upcoming">Upcoming</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                </Select>
              </Field>
            </div>
            <Field label="Total Contract Amount (INR)">
              <Input type="number" value={editingBatch.totalContractAmount} onChange={(e) => setEditingBatch({ ...editingBatch, totalContractAmount: Number(e.target.value) })} />
            </Field>
            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => {
                  deleteCollegeBatch(editingBatch.id);
                  setEditingBatch(null);
                  toast.info("Batch deleted");
                }}
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </Button>
              <div className="flex gap-2">
                <Button type="button" variant="secondary" onClick={() => setEditingBatch(null)}>Cancel</Button>
                <Button type="submit">Save Changes</Button>
              </div>
            </div>
          </form>
        )}
      </GlassModal>

      {/* ===== FULL EDIT YOY RENEWAL MODAL ===== */}
      <GlassModal
        open={Boolean(editingYoY)}
        onClose={() => setEditingYoY(null)}
        title="Edit YoY Renewal Record"
        maxWidth="max-w-[95vw] sm:max-w-[80vw]"
      >
        {editingYoY && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateYoYRenewal(editingYoY.id, editingYoY);
              toast.success("YoY record updated");
              setEditingYoY(null);
            }}
            className="space-y-4"
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="College Name" className="sm:col-span-2">
                <Input value={editingYoY.collegeName} onChange={(e) => setEditingYoY({ ...editingYoY, collegeName: e.target.value })} required />
              </Field>
              <Field label="City">
                <Input value={editingYoY.city} onChange={(e) => setEditingYoY({ ...editingYoY, city: e.target.value })} />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-4">
              <Field label="Department">
                <Select value={editingYoY.department} onChange={(e) => setEditingYoY({ ...editingYoY, department: e.target.value })}>
                  {data.departmentsMaster.map((d) => <option key={d.id} value={d.shortCode}>{d.shortCode}</option>)}
                </Select>
              </Field>
              <Field label="LY Month">
                <Select value={String(editingYoY.lastYearMonth)} onChange={(e) => setEditingYoY({ ...editingYoY, lastYearMonth: Number(e.target.value) })}>
                  {MONTH_NAMES.map((m, i) => <option key={m} value={String(i + 1)}>{m}</option>)}
                </Select>
              </Field>
              <Field label="LY Year">
                <Input type="number" value={editingYoY.lastYearYear} onChange={(e) => setEditingYoY({ ...editingYoY, lastYearYear: Number(e.target.value) })} />
              </Field>
              <Field label="Course">
                <Select value={editingYoY.lastYearCourse} onChange={(e) => setEditingYoY({ ...editingYoY, lastYearCourse: e.target.value })}>
                  {data.coursesMaster.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                </Select>
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-4">
              <Field label="Batches">
                <Input type="number" value={editingYoY.lastYearBatches} onChange={(e) => setEditingYoY({ ...editingYoY, lastYearBatches: Number(e.target.value) })} />
              </Field>
              <Field label="Students">
                <Input type="number" value={editingYoY.lastYearStudents} onChange={(e) => setEditingYoY({ ...editingYoY, lastYearStudents: Number(e.target.value) })} />
              </Field>
              <Field label="LY Revenue (INR)">
                <Input type="number" value={editingYoY.lastYearRevenue} onChange={(e) => setEditingYoY({ ...editingYoY, lastYearRevenue: Number(e.target.value) })} />
              </Field>
              <Field label="LY Profit (INR)">
                <Input type="number" value={editingYoY.lastYearProfit} onChange={(e) => setEditingYoY({ ...editingYoY, lastYearProfit: Number(e.target.value) })} />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Contact Name">
                <Input value={editingYoY.contactName} onChange={(e) => setEditingYoY({ ...editingYoY, contactName: e.target.value })} />
              </Field>
              <Field label="Phone">
                <Input value={editingYoY.phone} onChange={(e) => setEditingYoY({ ...editingYoY, phone: e.target.value })} />
              </Field>
              <Field label="Renewal Status">
                <Select value={editingYoY.renewalStatus} onChange={(e) => setEditingYoY({ ...editingYoY, renewalStatus: e.target.value as RenewalStatus })}>
                  <option value="not_contacted">Not Contacted</option>
                  <option value="reached_out">Reached Out</option>
                  <option value="proposal_sent">Proposal Sent</option>
                  <option value="renewed">Renewed ✓</option>
                  <option value="not_interested">Not Interested</option>
                  <option value="declined">Declined / Lost</option>
                </Select>
              </Field>
            </div>
            <Field label="Notes">
              <Textarea rows={3} value={editingYoY.notes} onChange={(e) => setEditingYoY({ ...editingYoY, notes: e.target.value })} />
            </Field>
            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => {
                  deleteYoYRenewal(editingYoY.id);
                  setEditingYoY(null);
                  toast.info("YoY record deleted");
                }}
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </Button>
              <div className="flex gap-2">
                <Button type="button" variant="secondary" onClick={() => setEditingYoY(null)}>Cancel</Button>
                <Button type="submit">Save Changes</Button>
              </div>
            </div>
          </form>
        )}
      </GlassModal>

      {/* ===== LEDGER TRANSACTION HISTORY MODAL ===== */}
      <GlassModal
        open={Boolean(historyTarget)}
        onClose={() => setHistoryTarget(null)}
        title="Payment & Expense History"
        subtitle={historyTarget?.label}
      >
        <div className="space-y-2.5">
          {historyEntries.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">No entries recorded yet.</p>
          ) : (
            historyEntries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Badge
                      className={
                        entry.type === "payment"
                          ? "bg-emerald-500/12 text-emerald-700"
                          : "bg-rose-500/12 text-rose-700"
                      }
                    >
                      {entry.type === "payment" ? "Payment" : "Expense"}
                    </Badge>
                    <span className="text-[13px] font-semibold text-slate-900">{entry.category}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {formatShortDate(entry.date)} • {entry.mode}
                    {entry.note ? ` • ${entry.note}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "tabular text-[13px] font-semibold",
                      entry.type === "payment" ? "text-emerald-700" : "text-rose-600"
                    )}
                  >
                    {entry.type === "payment" ? "+" : "−"}
                    {formatMoney(entry.amount, currency)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      deleteFinancialEntry(entry.id);
                      toast.info("Entry deleted & totals updated");
                    }}
                    className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </GlassModal>

      {/* ===== OUTREACH & ACTIVITY HUB MODAL ===== */}
      <GlassModal
        open={Boolean(activityDeal)}
        onClose={() => setActivityDealId(null)}
        title={activityDeal?.collegeName ?? ""}
        subtitle={
          activityDeal
            ? `${activityDeal.department} • ${activityDeal.city} • ${activityDeal.contactName}`
            : ""
        }
        maxWidth="max-w-[95vw] sm:max-w-[80vw]"
      >
        {activityDeal && (
          <div className="space-y-5">
            {/* Decision Maker Contact Card */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8E5DA] bg-white p-3.5">
              <div className="min-w-0 space-y-0.5 text-[12.5px]">
                <p className="font-semibold text-[#1E2C27]">
                  {activityDeal.contactName}{" "}
                  <span className="font-normal text-[#75847B]">• {activityDeal.contactRole}</span>
                </p>
                <div className="flex flex-wrap items-center gap-3 text-[12px] text-[#55665D]">
                  {activityDeal.email && (
                    <a
                      href={`mailto:${activityDeal.email}`}
                      className="inline-flex items-center gap-1 font-medium text-[#268C83] hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      {activityDeal.email}
                    </a>
                  )}
                  <span className="tabular inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 text-[#75847B]" />
                    {activityDeal.phone}
                  </span>
                  {activityDeal.linkedinUrl && (
                    <a
                      href={activityDeal.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-md bg-[#E6F2F0] px-1.5 py-0.5 text-[11px] font-semibold text-[#1D6D66] hover:underline"
                    >
                      LinkedIn <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {activityDeal.instagramUrl && (
                    <a
                      href={activityDeal.instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-md bg-[#FBF0DF] px-1.5 py-0.5 text-[11px] font-semibold text-[#9A4A22] hover:underline"
                    >
                      Instagram <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {activityDeal.otherUrl && (
                    <a
                      href={activityDeal.otherUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-md bg-[#F0EDE4] px-1.5 py-0.5 text-[11px] font-semibold text-[#55665D] hover:underline"
                    >
                      Link <Link2 className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {activityDeal.email && (
                  <Button
                    size="xs"
                    variant="secondary"
                    onClick={() => {
                      navigator.clipboard?.writeText(activityDeal.email || "");
                      toast.success("Email copied");
                    }}
                  >
                    <Copy className="h-3 w-3" /> Copy
                  </Button>
                )}
                <Button
                  size="xs"
                  variant="secondary"
                  onClick={() => {
                    const target = activityDeal;
                    setActivityDealId(null);
                    setEditingDeal({ ...target });
                  }}
                >
                  <Pencil className="h-3 w-3" /> Edit
                </Button>
              </div>
            </div>

            {/* Log New Outreach Activity */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const summary =
                  actSummary.trim() ||
                  `${ACTIVITY_META[actType].label} logged for ${activityDeal.department}`;
                const autoStage: CollegePipelineStage | undefined =
                  activityDeal.stage === "prospect" &&
                  ["intro_email", "call", "whatsapp", "meeting"].includes(actType)
                    ? "contacted"
                    : actType === "proposal" &&
                      ["prospect", "contacted", "follow_up"].includes(activityDeal.stage)
                    ? "proposal"
                    : undefined;
                logCollegeActivity(
                  activityDeal.id,
                  { type: actType, date: actDate, summary },
                  actNextFollowUp,
                  autoStage
                );
                setActSummary("");
                toast.success(
                  autoStage
                    ? `Logged & moved to ${autoStage.replace("_", " ")}!`
                    : "Activity logged & next follow-up updated"
                );
              }}
              className="space-y-3.5 rounded-xl border border-[#DCE8E0] bg-[#EFF5F1]/70 p-4"
            >
              <p className="text-[11px] font-semibold tracking-[0.06em] text-[#174C3C] uppercase">
                Log Outreach Activity
              </p>

              {/* 1-Click Activity Chips */}
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { key: "intro_email", label: "Intro Email", icon: <Mail className="h-3.5 w-3.5" /> },
                    { key: "followup_email", label: "Follow-Up Mail", icon: <Send className="h-3.5 w-3.5" /> },
                    { key: "call", label: "Call", icon: <Phone className="h-3.5 w-3.5" /> },
                    { key: "whatsapp", label: "WhatsApp", icon: <MessageCircle className="h-3.5 w-3.5" /> },
                    { key: "meeting", label: "Meeting", icon: <Handshake className="h-3.5 w-3.5" /> },
                    { key: "proposal", label: "Proposal", icon: <FileText className="h-3.5 w-3.5" /> },
                    { key: "note", label: "Note", icon: <HotIcon className="h-3.5 w-3.5" /> },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setActType(item.key)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11.5px] font-semibold transition-all",
                      actType === item.key
                        ? "border-[#174C3C] bg-[#174C3C] text-white shadow-xs"
                        : "border-[#E8E5DA] bg-white text-[#55665D] hover:border-[#174C3C]/40"
                    )}
                  >
                    {item.icon}
                    {item.label}
                  </button>
                ))}
              </div>

              <Field label="Activity Summary / Reply">
                <Textarea
                  rows={2}
                  value={actSummary}
                  onChange={(e) => setActSummary(e.target.value)}
                  placeholder="e.g., Sent intro brochure to HOD email; asked to follow up Friday morning."
                />
              </Field>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Activity Date">
                  <Input
                    type="date"
                    value={actDate}
                    onChange={(e) => setActDate(e.target.value)}
                    required
                  />
                </Field>
                <Field label="Next Follow-Up Date">
                  <Input
                    type="date"
                    value={actNextFollowUp}
                    onChange={(e) => setActNextFollowUp(e.target.value)}
                  />
                </Field>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-medium text-[#75847B]">Quick next:</span>
                  {[2, 5, 7, 14].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setActNextFollowUp(plusDaysISO(todayISO(), d))}
                      className="cursor-pointer rounded-md border border-[#E2DDD0] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#55665D] hover:border-[#174C3C] hover:text-[#174C3C]"
                    >
                      +{d}d
                    </button>
                  ))}
                </div>
                <Button type="submit" size="sm">
                  <Send className="h-3.5 w-3.5" />
                  Save Activity
                </Button>
              </div>
            </form>

            {/* Activity Timeline */}
            <div className="space-y-2.5">
              <p className="text-[11px] font-semibold tracking-[0.06em] text-[#75847B] uppercase">
                Timeline ({(activityDeal.activities ?? []).length})
              </p>
              {(activityDeal.activities ?? []).length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#D6D1C2] py-6 text-center text-xs text-[#75847B]">
                  No outreach logged yet. Start by sending an Intro Email above.
                </p>
              ) : (
                <div className="space-y-2">
                  {(activityDeal.activities ?? []).map((act) => {
                    const actor = data.team.find((m) => m.id === act.actorId);
                    const am = ACTIVITY_META[act.type];
                    return (
                      <div
                        key={act.id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-[#E8E5DA] bg-white p-3"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge className={am.badge}>{am.label}</Badge>
                            <span className="tabular text-[11px] text-[#75847B]">
                              {formatShortDate(act.date)}
                            </span>
                            {actor && (
                              <span className="text-[11px] text-[#75847B]">• {actor.name}</span>
                            )}
                          </div>
                          <p className="mt-1.5 text-[12.5px] text-[#1E2C27]">{act.summary}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </GlassModal>

      {/* Add College Deal Modal (Strictly Outreach Essentials!) */}
      <GlassModal
        open={dealModalOpen}
        onClose={() => setDealModalOpen(false)}
        title="Add College Prospect"
      >
        <form onSubmit={handleAddDeal} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="College Name"><Input value={dCollege} onChange={(e) => setDCollege(e.target.value)} required placeholder="e.g., Anna University CEG" /></Field>
            <Field label="City"><Input value={dCity} onChange={(e) => setDCity(e.target.value)} /></Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Department">
              <Select value={dDept} onChange={(e) => setDDept(e.target.value)}>
                {data.departmentsMaster.map((d) => <option key={d.id} value={d.shortCode}>{d.shortCode} — {d.name}</option>)}
              </Select>
            </Field>
            <Field label="Priority">
              <Select value={dTemp} onChange={(e) => setDTemp(e.target.value as "hot" | "warm" | "cold")}>
                <option value="warm">Warm</option>
                <option value="hot">Hot</option>
                <option value="cold">Cold</option>
              </Select>
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Contact Name"><Input value={dContact} onChange={(e) => setDContact(e.target.value)} placeholder="Dr. Ravi Shankar" /></Field>
            <Field label="Role"><Input value={dRole} onChange={(e) => setDRole(e.target.value)} placeholder="HOD / Placement Officer" /></Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Email"><Input type="email" value={dEmail} onChange={(e) => setDEmail(e.target.value)} placeholder="hod.cse@college.edu.in" /></Field>
            <Field label="Phone"><Input value={dPhone} onChange={(e) => setDPhone(e.target.value)} placeholder="+91 98..." /></Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="LinkedIn URL"><Input type="url" value={dLinkedin} onChange={(e) => setDLinkedin(e.target.value)} placeholder="https://linkedin.com/in/..." /></Field>
            <Field label="Instagram URL"><Input type="url" value={dInstagram} onChange={(e) => setDInstagram(e.target.value)} placeholder="https://instagram.com/..." /></Field>
            <Field label="Other Link"><Input type="url" value={dOtherUrl} onChange={(e) => setDOtherUrl(e.target.value)} placeholder="Website / profile" /></Field>
          </div>
          <Field label="First Follow-Up Date"><Input type="date" value={dNext} onChange={(e) => setDNext(e.target.value)} /></Field>
          <Field label="Notes"><Textarea rows={2} value={dNotes} onChange={(e) => setDNotes(e.target.value)} placeholder="Source, reference, notes..." /></Field>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setDealModalOpen(false)}>Cancel</Button>
            <Button type="submit">Add Prospect</Button>
          </div>
        </form>
      </GlassModal>

      {/* Add Batch Modal */}
      <GlassModal open={batchModalOpen} onClose={() => setBatchModalOpen(false)} title="Add Training Batch">
        <form onSubmit={handleAddBatch} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="College Name"><Input value={bCollege} onChange={(e) => setBCollege(e.target.value)} required /></Field>
            <Field label="City"><Input value={bCity} onChange={(e) => setBCity(e.target.value)} /></Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Department">
              <Select value={bDept} onChange={(e) => setBDept(e.target.value)}>
                {data.departmentsMaster.map((d) => <option key={d.id} value={d.shortCode}>{d.shortCode}</option>)}
              </Select>
            </Field>
            <Field label="Course">
              <Select value={bCourse} onChange={(e) => setBCourse(e.target.value)}>
                {data.coursesMaster.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
              </Select>
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Trainer"><Input value={bTrainer} onChange={(e) => setBTrainer(e.target.value)} /></Field>
            <Field label="Contract (INR)"><Input type="number" value={bAmount} onChange={(e) => setBAmount(e.target.value)} /></Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Start Date"><Input type="date" value={bStart} onChange={(e) => setBStart(e.target.value)} /></Field>
            <Field label="End Date"><Input type="date" value={bEnd} onChange={(e) => setBEnd(e.target.value)} /></Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Students"><Input type="number" value={bStudents} onChange={(e) => setBStudents(e.target.value)} /></Field>
            <Field label="Total Sessions"><Input type="number" value={bSessions} onChange={(e) => setBSessions(e.target.value)} /></Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setBatchModalOpen(false)}>Cancel</Button>
            <Button type="submit">Create Batch</Button>
          </div>
        </form>
      </GlassModal>

      {/* Add Past-Year YoY College Modal */}
      <GlassModal open={yoyModalOpen} onClose={() => setYoyModalOpen(false)} title="Add Past-Year College">
        <form onSubmit={handleAddYoY} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="College Name"><Input value={yCollege} onChange={(e) => setYCollege(e.target.value)} required /></Field>
            <Field label="City"><Input value={yCity} onChange={(e) => setYCity(e.target.value)} /></Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Department">
              <Select value={yDept} onChange={(e) => setYDept(e.target.value)}>
                {data.departmentsMaster.map((d) => <option key={d.id} value={d.shortCode}>{d.shortCode}</option>)}
              </Select>
            </Field>
            <Field label="Month">
              <Select value={yMonth} onChange={(e) => setYMonth(e.target.value)}>
                {MONTH_NAMES.map((m, i) => <option key={m} value={String(i + 1)}>{m}</option>)}
              </Select>
            </Field>
            <Field label="Year"><Input type="number" value={yYear} onChange={(e) => setYYear(e.target.value)} /></Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Course">
              <Select value={yCourse} onChange={(e) => setYCourse(e.target.value)}>
                {data.coursesMaster.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
              </Select>
            </Field>
            <Field label="Batches"><Input type="number" value={yBatches} onChange={(e) => setYBatches(e.target.value)} /></Field>
            <Field label="Students"><Input type="number" value={yStudents} onChange={(e) => setYStudents(e.target.value)} /></Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="LY Revenue (INR)"><Input type="number" value={yRev} onChange={(e) => setYRev(e.target.value)} /></Field>
            <Field label="LY Profit (INR)"><Input type="number" value={yProfit} onChange={(e) => setYProfit(e.target.value)} /></Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Contact"><Input value={yContact} onChange={(e) => setYContact(e.target.value)} /></Field>
            <Field label="Phone"><Input value={yPhone} onChange={(e) => setYPhone(e.target.value)} /></Field>
          </div>
          <Field label="Notes"><Textarea rows={2} value={yNotes} onChange={(e) => setYNotes(e.target.value)} /></Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setYoyModalOpen(false)}>Cancel</Button>
            <Button type="submit">Add Record</Button>
          </div>
        </form>
      </GlassModal>

      {/* Reason Prompt Modal */}
      <GlassModal
        open={Boolean(reasonPrompt)}
        onClose={() => setReasonPrompt(null)}
        title={`Mark as ${reasonPrompt?.stage === "not_interested" ? "Not Interested" : reasonPrompt?.stage === "declined" ? "Declined" : "Lost"}`}
        subtitle={reasonPrompt?.name}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!reasonPrompt) return;
            if (reasonPrompt.kind === "deal") {
              updateCollegeDeal(reasonPrompt.id, {
                stage: reasonPrompt.stage as CollegePipelineStage,
                lostReason: reasonPreset,
                notes: reasonNotes.trim(),
                ...(reasonFollowUp ? { nextFollowUpDate: reasonFollowUp } : {}),
              });
            } else {
              updateYoYRenewal(reasonPrompt.id, {
                renewalStatus: reasonPrompt.stage as RenewalStatus,
                lostReason: reasonPreset,
                notes: reasonNotes.trim(),
                ...(reasonFollowUp ? { nextFollowUpDate: reasonFollowUp } : {}),
              });
            }
            toast.success("Saved status, reason & notes");
            setReasonPrompt(null);
          }}
          className="space-y-4"
        >
          <Field label="Reason">
            <Select value={reasonPreset} onChange={(e) => setReasonPreset(e.target.value)}>
              {LOST_REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
            </Select>
          </Field>
          <Field label="Note — Why?">
            <Textarea rows={4} value={reasonNotes} onChange={(e) => setReasonNotes(e.target.value)} required />
          </Field>
          <Field label="Optional Re-Follow-Up Date">
            <Input type="date" value={reasonFollowUp} onChange={(e) => setReasonFollowUp(e.target.value)} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setReasonPrompt(null)}>Cancel</Button>
            <Button type="submit" variant="danger">Save</Button>
          </div>
        </form>
      </GlassModal>

      {ledgerTarget && (
        <FinancialEntryModal
          open={Boolean(ledgerTarget)}
          onClose={() => setLedgerTarget(null)}
          segment="colleges"
          entityId={ledgerTarget.id}
          entityLabel={ledgerTarget.label}
          defaultType={ledgerTarget.type}
        />
      )}
    </PageShell>
  );
}

export default function CollegesPage() {
  return (
    <Suspense fallback={<div className="glass-panel h-96 animate-pulse rounded-2xl" />}>
      <CollegesContent />
    </Suspense>
  );
}

"use client";

import React, { useMemo, useState } from "react";
import {
  Users,
  BookOpen,
  IndianRupee,
  CalendarClock,
  Plus,
  Laptop,
  MapPin,
  TrendingUp,
  Clock,
  SlidersHorizontal,
  Trash2,
  AlertCircle,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { useThrive } from "@/lib/data/store";
import type {
  CourseStudentLead,
  StudentPayment,
  TrainingMode,
} from "@/types/domain";
import { formatMoney, formatShortDate, todayISO, cn } from "@/lib/utils";
import {
  AnimatedTabs,
  GlassModal,
  PageShell,
  SlideDrawer,
} from "@/components/motion/primitives";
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
  Textarea,
} from "@/components/ui/glass";
import { SegmentDailyPlanner } from "@/components/shared/daily-planner";
import { FinancialEntryModal } from "@/components/shared/financial-ledger-modal";

type CoursesTab = "leads" | "batches" | "fees" | "planner";

const MODE_BADGE: Record<TrainingMode, { label: string; cls: string }> = {
  online: { label: "Online", cls: "bg-sky-500/12 text-sky-700" },
  in_office: { label: "In-Office", cls: "bg-emerald-500/12 text-emerald-700" },
  hybrid: { label: "Hybrid", cls: "bg-violet-500/12 text-violet-700" },
};

const STAGE_COLOR_PALETTE = [
  "#174C3C",
  "#268C83",
  "#2B7A78",
  "#D5A642",
  "#D97745",
  "#B85C5C",
  "#75847B",
  "#1E2C27",
];

const LOST_REASONS = [
  "Fee / Budget Issue",
  "Joined Another Institute",
  "Timing / Schedule Conflict",
  "Not Responding to Calls",
  "Waiting for Next Batch",
  "Looking for Online Only",
  "Changed Career Plan",
  "Other",
];

export default function CoursesPage() {
  const [tab, setTab] = useState<CoursesTab>("leads");
  const {
    data,
    activeUser,
    canViewFinancials,
    addCourseLead,
    updateCourseLead,
    moveCourseLeadStage,
    recordStudentPayment,
    deleteStudentPayment,
    addCourseLeadStage,
    deleteCourseLeadStage,
    addCourseBatch,
  } = useThrive();
  const currency = data.settings.currency;
  const stages = data.courseLeadStages;

  const [modeFilter, setModeFilter] = useState<TrainingMode | "all">("all");
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [stagesModalOpen, setStagesModalOpen] = useState(false);
  const [ledgerTarget, setLedgerTarget] = useState<{
    id: string;
    label: string;
    type: "payment" | "expense";
  } | null>(null);

  // Selected student for Partial Payment & Details Drawer
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payDate, setPayDate] = useState(todayISO());
  const [payMode, setPayMode] = useState<StudentPayment["mode"]>("UPI");
  const [payNote, setPayNote] = useState("");

  // Reason prompt for negative stage (Lost / Not Interested)
  const [reasonPrompt, setReasonPrompt] = useState<{
    id: string;
    name: string;
    stageKey: string;
    stageLabel: string;
  } | null>(null);
  const [reasonPreset, setReasonPreset] = useState(LOST_REASONS[0]);
  const [reasonNotes, setReasonNotes] = useState("");

  // Custom Stage form
  const [stLabel, setStLabel] = useState("");
  const [stColor, setStColor] = useState(STAGE_COLOR_PALETTE[0]);
  const [stIsNegative, setStIsNegative] = useState(false);
  const [stIsEnrolled, setStIsEnrolled] = useState(false);

  // Lead form
  const [lName, setLName] = useState("");
  const [lPhone, setLPhone] = useState("");
  const [lEmail, setLEmail] = useState("");
  const [lCourse, setLCourse] = useState(
    data.coursesMaster[0]?.name ?? "Data Analytics Bootcamp"
  );
  const [lMode, setLMode] = useState<TrainingMode>("in_office");
  const [lSource, setLSource] = useState("Instagram");
  const [lFee, setLFee] = useState("18500");
  const [lDiscount, setLDiscount] = useState("0");
  const [lPaid, setLPaid] = useState("0");
  const [lNotes, setLNotes] = useState("");

  // Batch form
  const [bCode, setBCode] = useState("");
  const [bCourse, setBCourse] = useState(
    data.coursesMaster[0]?.name ?? "Power BI Mastery"
  );
  const [bMode, setBMode] = useState<TrainingMode>("in_office");
  const [bSchedule, setBSchedule] = useState("Sat & Sun • 10 AM - 1 PM");
  const [bCap, setBCap] = useState("25");

  const enrolledKeys = useMemo(
    () => new Set(stages.filter((s) => s.isEnrolled).map((s) => s.key)),
    [stages]
  );

  const negativeKeys = useMemo(
    () => new Set(stages.filter((s) => s.isNegative).map((s) => s.key)),
    [stages]
  );

  const filteredLeads = useMemo(
    () =>
      data.courseLeads.filter((l) => {
        if (modeFilter !== "all" && l.mode !== modeFilter) return false;
        if (stageFilter !== "all" && l.stage !== stageFilter) return false;
        return true;
      }),
    [data.courseLeads, modeFilter, stageFilter]
  );

  const summary = useMemo(() => {
    const enrolled = data.courseLeads.filter(
      (l) => enrolledKeys.has(l.stage) || l.stage === "enrolled"
    );
    const totalFee = enrolled.reduce(
      (s, l) => s + Math.max(0, l.courseFee - l.discount),
      0
    );
    const paid = enrolled.reduce((s, l) => s + l.amountPaid, 0);
    const pending = Math.max(0, totalFee - paid);
    const expenses = data.courseBatches.reduce((s, b) => s + b.totalExpenses, 0);
    const cohortPayments = data.financialEntries
      .filter((e) => e.segment === "courses" && e.type === "payment")
      .reduce((s, e) => s + e.amount, 0);
    return {
      enrolledCount: enrolled.length,
      warmLeads: data.courseLeads.filter(
        (l) => !enrolledKeys.has(l.stage) && !negativeKeys.has(l.stage)
      ).length,
      paid,
      pending,
      totalFee,
      expenses,
      profit: cohortPayments - expenses,
    };
  }, [data.courseLeads, data.courseBatches, data.financialEntries, enrolledKeys, negativeKeys]);

  const selectedLead: CourseStudentLead | undefined = data.courseLeads.find(
    (l) => l.id === selectedLeadId
  );

  const openPaymentDrawer = (lead: CourseStudentLead) => {
    setSelectedLeadId(lead.id);
    const net = Math.max(0, lead.courseFee - lead.discount);
    const due = Math.max(0, net - lead.amountPaid);
    setPayAmount(due > 0 ? String(Math.min(5000, due)) : "");
    setPayDate(todayISO());
    setPayMode("UPI");
    setPayNote("");
  };

  const handleStageChange = (lead: CourseStudentLead, nextStageKey: string) => {
    const st = stages.find((s) => s.key === nextStageKey);
    if (st?.isNegative) {
      setReasonPreset(lead.lostReason || LOST_REASONS[0]);
      setReasonNotes(lead.notes || "");
      setReasonPrompt({
        id: lead.id,
        name: lead.name,
        stageKey: nextStageKey,
        stageLabel: st.label,
      });
      return;
    }
    moveCourseLeadStage(lead.id, nextStageKey);
    toast.success(`Updated ${lead.name} to ${st?.label ?? nextStageKey}`);
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead) return;
    const amt = Number(payAmount);
    if (!amt || amt <= 0) {
      toast.error("Enter a valid payment amount");
      return;
    }
    recordStudentPayment(selectedLead.id, {
      amount: amt,
      date: payDate,
      mode: payMode,
      note: payNote.trim() || "Partial installment",
    });
    setPayAmount("");
    setPayNote("");
    toast.success(`Recorded ${formatMoney(amt, currency)} payment for ${selectedLead.name}!`);
  };

  const handleAddCustomStage = (e: React.FormEvent) => {
    e.preventDefault();
    const label = stLabel.trim();
    if (!label) return;
    const key = label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "");
    if (stages.some((s) => s.key === key)) {
      toast.error("A stage with that name already exists");
      return;
    }
    addCourseLeadStage({
      key: key || `stage_${Date.now()}`,
      label,
      color: stColor,
      isNegative: stIsNegative,
      isEnrolled: stIsEnrolled,
    });
    setStLabel("");
    setStIsNegative(false);
    setStIsEnrolled(false);
    toast.success(`Added custom stage "${label}"`);
  };

  const handleAddLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lName.trim()) return;
    const paidNum = Number(lPaid) || 0;
    addCourseLead({
      name: lName.trim(),
      phone: lPhone.trim() || "+91 —",
      email: lEmail.trim(),
      courseName: lCourse,
      mode: lMode,
      source: lSource,
      stage: paidNum > 0 ? "enrolled" : stages[0]?.key || "new",
      ownerId: activeUser.id,
      courseFee: Number(lFee) || 0,
      discount: Number(lDiscount) || 0,
      amountPaid: paidNum,
      payments:
        paidNum > 0
          ? [
              {
                id: `sp-${Date.now()}`,
                amount: paidNum,
                date: todayISO(),
                mode: "UPI",
                note: "Initial enrollment payment",
              },
            ]
          : [],
      nextFollowUpDate: todayISO(),
      notes: lNotes.trim(),
    });
    setLName("");
    setLPhone("");
    setLEmail("");
    setLNotes("");
    setLPaid("0");
    setLDiscount("0");
    setLeadModalOpen(false);
    toast.success("Student enquiry added");
  };

  const handleAddBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bCode.trim()) return;
    addCourseBatch({
      batchCode: bCode.trim().toUpperCase(),
      courseName: bCourse,
      mode: bMode,
      trainerName: activeUser.name,
      startDate: "2027-01-16",
      endDate: "2027-03-20",
      schedule: bSchedule,
      capacity: Number(bCap) || 25,
      enrolledCount: 0,
      progressPct: 0,
      status: "upcoming",
      totalExpenses: 0,
    });
    setBCode("");
    setBatchModalOpen(false);
    toast.success("Course cohort created");
  };

  return (
    <PageShell>
      <SectionHeader
        accentClass="from-emerald-600 to-teal-500"
        title="Online & Office Courses"
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => setStagesModalOpen(true)}>
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Manage Stages
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setBatchModalOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              New Cohort
            </Button>
            <Button
              variant="gradient"
              gradientClass="from-emerald-600 to-teal-500"
              size="sm"
              onClick={() => setLeadModalOpen(true)}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Student Lead
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Enrolled Students"
          value={`${summary.enrolledCount}`}
          subtext={`${summary.warmLeads} active leads`}
          accentGradient="from-emerald-600 to-teal-500"
          icon={<Users className="h-4 w-4" />}
        />
        <KpiCard
          label="Office & Online Cohorts"
          value={`${data.courseBatches.length}`}
          subtext={`${data.courseBatches.filter((b) => b.mode === "in_office").length} In-Office • ${data.courseBatches.filter((b) => b.mode !== "in_office").length} Online/Hybrid`}
          accentGradient="from-sky-500 to-blue-600"
          icon={<Laptop className="h-4 w-4" />}
        />
        <KpiCard
          label="Student Fees Collected"
          value={formatMoney(summary.paid, currency, true)}
          subtext={`Pending due ${formatMoney(summary.pending, currency, true)}`}
          accentGradient="from-amber-500 to-orange-500"
          icon={<IndianRupee className="h-4 w-4" />}
          restricted={!canViewFinancials}
        />
        <KpiCard
          label="Cohort Net Profit"
          value={formatMoney(summary.profit, currency, true)}
          subtext={`Expenses ${formatMoney(summary.expenses, currency, true)}`}
          accentGradient="from-indigo-600 to-violet-600"
          icon={<TrendingUp className="h-4 w-4" />}
          restricted={!canViewFinancials}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <AnimatedTabs<CoursesTab>
          layoutId="courses-subtabs"
          accentClass="from-emerald-600 to-teal-500"
          value={tab}
          onChange={setTab}
          options={[
            { value: "leads", label: "Leads & Students", badge: filteredLeads.length, icon: <Users className="h-3.5 w-3.5" /> },
            { value: "batches", label: "Cohorts & Modes", badge: data.courseBatches.length, icon: <BookOpen className="h-3.5 w-3.5" /> },
            { value: "fees", label: "Fees & Profit", icon: <IndianRupee className="h-3.5 w-3.5" /> },
            { value: "planner", label: "Daily Planner", icon: <CalendarClock className="h-3.5 w-3.5" /> },
          ]}
        />

        {tab === "leads" && (
          <div className="flex flex-wrap items-center gap-2">
            <Select
              className="w-auto min-w-[160px] text-xs"
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
            >
              <option value="all">All Stages</option>
              {stages.map((st) => (
                <option key={st.id} value={st.key}>
                  {st.label}
                </option>
              ))}
            </Select>
            <Select
              className="w-auto min-w-[135px] text-xs"
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value as TrainingMode | "all")}
            >
              <option value="all">All Modes</option>
              <option value="in_office">In-Office</option>
              <option value="online">Online</option>
              <option value="hybrid">Hybrid</option>
            </Select>
          </div>
        )}
      </div>

      {/* LEADS & STUDENTS TABLE */}
      {tab === "leads" && (
        <GlassCard className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left">
              <thead className="border-b border-slate-900/[0.06] bg-slate-50/70 text-[11px] font-semibold tracking-[0.04em] text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3">Student / Lead</th>
                  <th className="px-3 py-3">Course &amp; Mode</th>
                  <th className="px-3 py-3">Source</th>
                  <th className="px-3 py-3">Stage</th>
                  <th className="px-3 py-3">Follow-Up</th>
                  <th className="px-4 py-3 text-right">Fee / Paid</th>
                  <th className="px-4 py-3 text-right">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/[0.05] text-[13px]">
                {filteredLeads.map((l) => {
                  const netFee = Math.max(0, l.courseFee - l.discount);
                  const due = Math.max(0, netFee - l.amountPaid);
                  const stObj = stages.find((s) => s.key === l.stage);
                  const isNeg = Boolean(stObj?.isNegative);
                  const instCount = l.payments?.length ?? (l.amountPaid > 0 ? 1 : 0);
                  return (
                    <tr
                      key={l.id}
                      className={cn(
                        "transition-colors hover:bg-emerald-500/[0.025]",
                        isNeg && "bg-rose-500/[0.02]"
                      )}
                    >
                      <td
                        className="cursor-pointer px-5 py-3.5"
                        onClick={() => openPaymentDrawer(l)}
                      >
                        <p className="font-semibold text-slate-950">{l.name}</p>
                        <p className="tabular text-[11px] text-slate-400">{l.phone}</p>
                        {isNeg && l.lostReason && (
                          <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-rose-500/12 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">
                            <AlertCircle className="h-3 w-3" />
                            {l.lostReason}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="text-[12.5px] font-medium text-slate-800">
                          {l.courseName}
                        </p>
                        <Badge className={cn("mt-1", MODE_BADGE[l.mode].cls)}>
                          {MODE_BADGE[l.mode].label}
                        </Badge>
                      </td>
                      <td className="px-3 py-3.5 text-[12.5px] text-slate-600">
                        {l.source}
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: stObj?.color ?? "#64748B" }}
                          />
                          <Select
                            className="w-36 py-1.5 text-[12px]"
                            value={l.stage}
                            onChange={(e) => handleStageChange(l, e.target.value)}
                          >
                            {stages.map((st) => (
                              <option key={st.id} value={st.key}>
                                {st.label}
                              </option>
                            ))}
                          </Select>
                        </div>
                      </td>
                      <td className="tabular px-3 py-3.5 text-[12px] text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          {formatShortDate(l.nextFollowUpDate)}
                        </span>
                      </td>
                      <td className="tabular px-4 py-3.5 text-right">
                        {canViewFinancials ? (
                          <div>
                            <p className="text-[12.5px] font-semibold text-emerald-700">
                              Paid: {formatMoney(l.amountPaid, currency)}
                            </p>
                            <p className="text-[11px] font-medium text-amber-700">
                              {due > 0 ? `Due: ${formatMoney(due, currency)}` : "Cleared ✓"}
                              {instCount > 0 && (
                                <span className="ml-1 text-slate-400">
                                  ({instCount}x)
                                </span>
                              )}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">Restricted</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Button
                          size="xs"
                          variant={due > 0 && canViewFinancials ? "gradient" : "secondary"}
                          gradientClass="from-emerald-600 to-teal-500"
                          onClick={() => openPaymentDrawer(l)}
                        >
                          <Wallet className="h-3.5 w-3.5" />
                          {due > 0 ? "Pay / Edit" : "History"}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
                {filteredLeads.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-xs text-slate-500">
                      No students match these filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {/* BATCHES / COHORTS */}
      {tab === "batches" && (
        <div className="grid gap-4 md:grid-cols-3">
          {data.courseBatches.map((b) => {
            const fillPct = Math.round((b.enrolledCount / Math.max(1, b.capacity)) * 100);
            return (
              <GlassCard key={b.id} className="space-y-4">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge className={MODE_BADGE[b.mode].cls}>{MODE_BADGE[b.mode].label}</Badge>
                    <Badge className="bg-slate-900/[0.05] font-mono text-slate-600">
                      {b.batchCode}
                    </Badge>
                  </div>
                  <h3 className="mt-2 text-[15px] font-semibold text-slate-950">
                    {b.courseName}
                  </h3>
                  <p className="mt-0.5 text-[12px] text-slate-500">
                    <MapPin className="mr-1 inline h-3 w-3" />
                    {b.schedule}
                  </p>
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between text-[12px] font-medium">
                    <span className="text-slate-600">
                      Seats Filled ({b.enrolledCount}/{b.capacity})
                    </span>
                    <span className="tabular text-emerald-700">{fillPct}%</span>
                  </div>
                  <ProgressBar value={fillPct} gradientClass="from-emerald-600 to-teal-500" />
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between text-[12px] font-medium">
                    <span className="text-slate-600">Syllabus Progress</span>
                    <span className="tabular text-indigo-700">{b.progressPct}%</span>
                  </div>
                  <ProgressBar value={b.progressPct} />
                </div>
                <div className="flex items-center justify-between border-t border-slate-900/[0.06] pt-3 text-[12px] text-slate-500">
                  <span>
                    Trainer: <strong className="text-slate-800">{b.trainerName}</strong>
                  </span>
                  <span className="tabular">{formatShortDate(b.startDate)}</span>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {/* FEES & PROFIT */}
      {tab === "fees" &&
        (canViewFinancials ? (
          <GlassCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-[15px] font-semibold text-slate-950">
                  Installment Ledger
                </h3>
              </div>
              <Badge className="bg-emerald-500/12 font-semibold text-emerald-700">
                Collected: {formatMoney(summary.paid, currency)} • Pending:{" "}
                {formatMoney(summary.pending, currency)}
              </Badge>
            </div>
            <div className="space-y-2.5">
              {data.courseLeads
                .filter((l) => enrolledKeys.has(l.stage) || l.amountPaid > 0)
                .map((l) => {
                  const netFee = Math.max(0, l.courseFee - l.discount);
                  const due = Math.max(0, netFee - l.amountPaid);
                  const pct = netFee > 0 ? Math.round((l.amountPaid / netFee) * 100) : 0;
                  return (
                    <div
                      key={l.id}
                      className="glass-subtle flex flex-wrap items-center justify-between gap-4 rounded-xl p-3.5"
                    >
                      <div className="min-w-[200px] flex-1">
                        <p className="text-[13.5px] font-semibold text-slate-950">{l.name}</p>
                        <p className="text-[12px] text-slate-500">
                          {l.courseName} • {MODE_BADGE[l.mode].label} •{" "}
                          {l.payments?.length ?? 1} payment(s)
                        </p>
                        <div className="mt-2 max-w-xs">
                          <ProgressBar
                            value={pct}
                            gradientClass={
                              due === 0
                                ? "from-emerald-600 to-teal-500"
                                : "from-amber-500 to-emerald-500"
                            }
                          />
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="tabular text-right text-[12px]">
                          <p className="font-semibold text-slate-900">
                            Net Fee: {formatMoney(netFee, currency)}
                          </p>
                          <p className="font-semibold text-emerald-700">
                            Paid: {formatMoney(l.amountPaid, currency)} ({pct}%) •{" "}
                            <span className="text-amber-700">
                              {due > 0 ? `Due: ${formatMoney(due, currency)}` : "Cleared ✓"}
                            </span>
                          </p>
                        </div>
                        <Button
                          size="xs"
                          variant={due > 0 ? "gradient" : "secondary"}
                          gradientClass="from-emerald-600 to-teal-500"
                          onClick={() => openPaymentDrawer(l)}
                        >
                          {due > 0 ? "+ Installment" : "View Ledger"}
                        </Button>
                      </div>
                    </div>
                  );
                })}
            </div>
            <div className="flex flex-wrap gap-2 border-t border-slate-900/[0.06] pt-4">
              {data.courseBatches.map((b) => (
                <Button
                  key={b.id}
                  size="xs"
                  variant="secondary"
                  onClick={() =>
                    setLedgerTarget({ id: b.id, label: b.batchCode, type: "expense" })
                  }
                >
                  Log Expense • {b.batchCode}
                </Button>
              ))}
            </div>
          </GlassCard>
        ) : (
          <GlassCard className="py-12 text-center text-sm font-medium text-slate-500">
            Student fee totals &amp; cohort profits are restricted to Admins and authorized Members.
          </GlassCard>
        ))}

      {/* DAILY PLANNER */}
      {tab === "planner" && (
        <SegmentDailyPlanner
          segment="courses"
          title="Online & Office Courses Daily Planner"
          accentGradient="from-emerald-600 to-teal-500"
        />
      )}

      {/* STUDENT PARTIAL PAYMENT & DETAILS DRAWER */}
      <SlideDrawer
        open={Boolean(selectedLead)}
        onClose={() => setSelectedLeadId(null)}
        title={selectedLead?.name ?? ""}
        subtitle={
          selectedLead
            ? `${selectedLead.courseName} • ${MODE_BADGE[selectedLead.mode].label} • ${selectedLead.phone}`
            : ""
        }
      >
        {selectedLead && (() => {
          const netFee = Math.max(0, selectedLead.courseFee - selectedLead.discount);
          const due = Math.max(0, netFee - selectedLead.amountPaid);
          const pct = netFee > 0 ? Math.round((selectedLead.amountPaid / netFee) * 100) : 0;
          const paymentList = selectedLead.payments ?? [];

          return (
            <div className="space-y-5">
              {/* Stage & Follow-Up */}
              <div className="grid grid-cols-2 gap-3">
                <Field label="Stage">
                  <Select
                    value={selectedLead.stage}
                    onChange={(e) => handleStageChange(selectedLead, e.target.value)}
                  >
                    {stages.map((st) => (
                      <option key={st.id} value={st.key}>
                        {st.label}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Next Follow-Up">
                  <Input
                    type="date"
                    value={selectedLead.nextFollowUpDate}
                    onChange={(e) =>
                      updateCourseLead(selectedLead.id, {
                        nextFollowUpDate: e.target.value,
                      })
                    }
                  />
                </Field>
              </div>

              {/* Financial Summary & Editable Fee/Discount */}
              {canViewFinancials && (
                <>
                  <div className="rounded-2xl border border-slate-900/[0.07] bg-slate-50/80 p-4 space-y-3">
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div>
                        <p className="text-[10.5px] font-semibold text-slate-500 uppercase">
                          Net Fee
                        </p>
                        <p className="tabular text-base font-semibold text-slate-950">
                          {formatMoney(netFee, currency)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10.5px] font-semibold text-slate-500 uppercase">
                          Paid
                        </p>
                        <p className="tabular text-base font-semibold text-emerald-700">
                          {formatMoney(selectedLead.amountPaid, currency)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10.5px] font-semibold text-slate-500 uppercase">
                          Balance Due
                        </p>
                        <p className="tabular text-base font-semibold text-amber-700">
                          {formatMoney(due, currency)}
                        </p>
                      </div>
                    </div>
                    <ProgressBar
                      value={pct}
                      gradientClass="from-emerald-600 to-teal-500"
                    />
                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <Field label="Course Fee (INR)">
                        <Input
                          type="number"
                          value={selectedLead.courseFee}
                          onChange={(e) =>
                            updateCourseLead(selectedLead.id, {
                              courseFee: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                        />
                      </Field>
                      <Field label="Discount (INR)">
                        <Input
                          type="number"
                          value={selectedLead.discount}
                          onChange={(e) =>
                            updateCourseLead(selectedLead.id, {
                              discount: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                        />
                      </Field>
                    </div>
                  </div>

                  {/* Add Partial Payment Form */}
                  <form
                    onSubmit={handleRecordPayment}
                    className="space-y-3 rounded-2xl border border-emerald-200/80 bg-emerald-500/[0.04] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-[13px] font-semibold text-slate-950">
                        Record Partial / Full Payment
                      </h4>
                      {due === 0 && (
                        <Badge className="bg-emerald-500/15 text-emerald-700">
                          Fee Cleared ✓
                        </Badge>
                      )}
                    </div>

                    {/* Quick Amount Chips */}
                    {due > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {[2000, 5000]
                          .filter((v) => v < due)
                          .map((v) => (
                            <button
                              key={v}
                              type="button"
                              onClick={() => setPayAmount(String(v))}
                              className="cursor-pointer rounded-lg border border-slate-900/10 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-emerald-400 hover:text-emerald-700"
                            >
                              {formatMoney(v, currency)}
                            </button>
                          ))}
                        <button
                          type="button"
                          onClick={() => setPayAmount(String(Math.round(due / 2)))}
                          className="cursor-pointer rounded-lg border border-slate-900/10 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-emerald-400 hover:text-emerald-700"
                        >
                          50% ({formatMoney(Math.round(due / 2), currency)})
                        </button>
                        <button
                          type="button"
                          onClick={() => setPayAmount(String(due))}
                          className="cursor-pointer rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
                        >
                          Full Due ({formatMoney(due, currency)})
                        </button>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2.5">
                      <Field label="Amount (INR)">
                        <Input
                          type="number"
                          min="1"
                          placeholder="e.g. 3500"
                          value={payAmount}
                          onChange={(e) => setPayAmount(e.target.value)}
                          required
                        />
                      </Field>
                      <Field label="Payment Date">
                        <Input
                          type="date"
                          value={payDate}
                          onChange={(e) => setPayDate(e.target.value)}
                          required
                        />
                      </Field>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <Field label="Mode">
                        <Select
                          value={payMode}
                          onChange={(e) =>
                            setPayMode(e.target.value as StudentPayment["mode"])
                          }
                        >
                          <option value="UPI">UPI</option>
                          <option value="Bank Transfer">Bank Transfer</option>
                          <option value="NEFT/RTGS">NEFT/RTGS</option>
                          <option value="Razorpay">Razorpay</option>
                          <option value="Cash">Cash</option>
                          <option value="Card">Card</option>
                        </Select>
                      </Field>
                      <Field label="Note / Ref #">
                        <Input
                          placeholder="Installment 2 / UTR"
                          value={payNote}
                          onChange={(e) => setPayNote(e.target.value)}
                        />
                      </Field>
                    </div>
                    <Button
                      type="submit"
                      variant="gradient"
                      gradientClass="from-emerald-600 to-teal-500"
                      size="sm"
                      className="w-full"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Payment Entry
                    </Button>
                  </form>

                  {/* Installment History */}
                  <div className="space-y-2">
                    <h4 className="text-[11px] font-semibold tracking-[0.04em] text-slate-500 uppercase">
                      Payment History ({paymentList.length})
                    </h4>
                    {paymentList.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-slate-300 py-5 text-center text-xs text-slate-400">
                        No installments recorded yet.
                      </p>
                    ) : (
                      paymentList.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-900/[0.06] bg-white px-3.5 py-2.5"
                        >
                          <div className="min-w-0">
                            <p className="tabular text-[13px] font-semibold text-emerald-700">
                              {formatMoney(p.amount, currency)}
                            </p>
                            <p className="truncate text-[11px] text-slate-500">
                              {formatShortDate(p.date)} • {p.mode}
                              {p.note ? ` • ${p.note}` : ""}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              deleteStudentPayment(selectedLead.id, p.id);
                              toast.info("Removed payment entry & recalculated balance");
                            }}
                            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            aria-label="Delete payment"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}

              {/* Notes */}
              <Field label="Student Notes / Objections">
                <Textarea
                  rows={3}
                  value={selectedLead.notes}
                  onChange={(e) =>
                    updateCourseLead(selectedLead.id, { notes: e.target.value })
                  }
                  placeholder="Call updates, preferred timing, discount notes..."
                />
              </Field>
            </div>
          );
        })()}
      </SlideDrawer>

      {/* MANAGE CUSTOM STAGES MODAL */}
      <GlassModal
        open={stagesModalOpen}
        onClose={() => setStagesModalOpen(false)}
        title="Manage Student Lead Stages"
        subtitle="Add custom stages tailored to your admission pipeline."
      >
        <div className="space-y-4">
          <form onSubmit={handleAddCustomStage} className="space-y-3 rounded-2xl border border-slate-900/[0.07] bg-slate-50/70 p-3.5">
            <Field label="New Stage Name">
              <Input
                value={stLabel}
                onChange={(e) => setStLabel(e.target.value)}
                placeholder="e.g., Office Visit Booked, Token Paid, Scholarship..."
                required
              />
            </Field>
            <div className="space-y-1.5">
              <span className="text-[12px] font-medium text-slate-600">Color</span>
              <div className="flex flex-wrap gap-2">
                {STAGE_COLOR_PALETTE.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setStColor(hex)}
                    style={{ backgroundColor: hex }}
                    className={cn(
                      "h-6 w-6 cursor-pointer rounded-full transition-transform",
                      stColor === hex && "scale-110 ring-2 ring-slate-900 ring-offset-2"
                    )}
                    aria-label={`Select color ${hex}`}
                  />
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-4 pt-1 text-xs font-medium text-slate-700">
              <label className="inline-flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={stIsEnrolled}
                  onChange={(e) => {
                    setStIsEnrolled(e.target.checked);
                    if (e.target.checked) setStIsNegative(false);
                  }}
                  className="accent-emerald-600"
                />
                Counts as Enrolled
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={stIsNegative}
                  onChange={(e) => {
                    setStIsNegative(e.target.checked);
                    if (e.target.checked) setStIsEnrolled(false);
                  }}
                  className="accent-rose-600"
                />
                Ask reason note (Lost / Declined)
              </label>
            </div>
            <Button
              type="submit"
              variant="gradient"
              gradientClass="from-emerald-600 to-teal-500"
              size="sm"
              className="w-full"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Custom Stage
            </Button>
          </form>

          <div className="space-y-2">
            {stages.map((st) => (
              <div
                key={st.id}
                className="flex items-center justify-between rounded-xl border border-slate-900/[0.06] bg-white px-3.5 py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: st.color }}
                  />
                  <span className="text-[13px] font-semibold text-slate-900">
                    {st.label}
                  </span>
                  {st.isEnrolled && (
                    <Badge className="bg-emerald-500/12 text-emerald-700">Enrolled</Badge>
                  )}
                  {st.isNegative && (
                    <Badge className="bg-rose-500/12 text-rose-700">Reason Note</Badge>
                  )}
                </div>
                <button
                  type="button"
                  disabled={stages.length <= 2}
                  onClick={() => {
                    deleteCourseLeadStage(st.id);
                    toast.info(`Removed stage "${st.label}"`);
                  }}
                  className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </GlassModal>

      {/* LOST / NOT INTERESTED REASON MODAL */}
      <GlassModal
        open={Boolean(reasonPrompt)}
        onClose={() => setReasonPrompt(null)}
        title={`Mark as ${reasonPrompt?.stageLabel ?? "Lost"}`}
        subtitle={reasonPrompt?.name}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!reasonPrompt) return;
            updateCourseLead(reasonPrompt.id, {
              stage: reasonPrompt.stageKey,
              lostReason: reasonPreset,
              notes: reasonNotes.trim(),
            });
            toast.success("Saved stage, reason & note");
            setReasonPrompt(null);
          }}
          className="space-y-4"
        >
          <Field label="Reason">
            <Select
              value={reasonPreset}
              onChange={(e) => setReasonPreset(e.target.value)}
            >
              {LOST_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Note — Why Not Interested / Lost?">
            <Textarea
              rows={3}
              value={reasonNotes}
              onChange={(e) => setReasonNotes(e.target.value)}
              placeholder="Write brief reason or when to follow up again..."
              required
            />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setReasonPrompt(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger">
              Save Reason &amp; Note
            </Button>
          </div>
        </form>
      </GlassModal>

      {/* Add Student Lead Modal */}
      <GlassModal
        open={leadModalOpen}
        onClose={() => setLeadModalOpen(false)}
        title="Add Student Enquiry / Enrollment"
      >
        <form onSubmit={handleAddLead} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Student Name">
              <Input value={lName} onChange={(e) => setLName(e.target.value)} required />
            </Field>
            <Field label="Phone">
              <Input value={lPhone} onChange={(e) => setLPhone(e.target.value)} placeholder="+91 98..." />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Course (Master)">
              <Select value={lCourse} onChange={(e) => setLCourse(e.target.value)}>
                {data.coursesMaster.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Training Mode">
              <Select value={lMode} onChange={(e) => setLMode(e.target.value as TrainingMode)}>
                <option value="in_office">In-Office Training</option>
                <option value="online">Online Live</option>
                <option value="hybrid">Hybrid</option>
              </Select>
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Lead Source">
              <Select value={lSource} onChange={(e) => setLSource(e.target.value)}>
                {data.channelsMaster.map((ch) => (
                  <option key={ch.id} value={ch.name}>
                    {ch.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Email (optional)">
              <Input type="email" value={lEmail} onChange={(e) => setLEmail(e.target.value)} />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Course Fee (INR)">
              <Input type="number" value={lFee} onChange={(e) => setLFee(e.target.value)} />
            </Field>
            <Field label="Discount (INR)">
              <Input type="number" value={lDiscount} onChange={(e) => setLDiscount(e.target.value)} />
            </Field>
            <Field label="Initial Paid (INR)">
              <Input type="number" value={lPaid} onChange={(e) => setLPaid(e.target.value)} />
            </Field>
          </div>
          <Field label="Notes">
            <Textarea rows={2} value={lNotes} onChange={(e) => setLNotes(e.target.value)} />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setLeadModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gradient" gradientClass="from-emerald-600 to-teal-500">
              Save Student
            </Button>
          </div>
        </form>
      </GlassModal>

      {/* Add Cohort Modal */}
      <GlassModal
        open={batchModalOpen}
        onClose={() => setBatchModalOpen(false)}
        title="New Online / In-Office Cohort"
      >
        <form onSubmit={handleAddBatch} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Batch Code">
              <Input value={bCode} onChange={(e) => setBCode(e.target.value)} placeholder="PBI-FEB27-OFF" required />
            </Field>
            <Field label="Mode">
              <Select value={bMode} onChange={(e) => setBMode(e.target.value as TrainingMode)}>
                <option value="in_office">In-Office</option>
                <option value="online">Online</option>
                <option value="hybrid">Hybrid</option>
              </Select>
            </Field>
          </div>
          <Field label="Course (Master)">
            <Select value={bCourse} onChange={(e) => setBCourse(e.target.value)}>
              {data.coursesMaster.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Schedule">
              <Input value={bSchedule} onChange={(e) => setBSchedule(e.target.value)} />
            </Field>
            <Field label="Seat Capacity">
              <Input type="number" value={bCap} onChange={(e) => setBCap(e.target.value)} />
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setBatchModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gradient" gradientClass="from-emerald-600 to-teal-500">
              Create Cohort
            </Button>
          </div>
        </form>
      </GlassModal>

      {ledgerTarget && (
        <FinancialEntryModal
          open={Boolean(ledgerTarget)}
          onClose={() => setLedgerTarget(null)}
          segment="courses"
          entityId={ledgerTarget.id}
          entityLabel={ledgerTarget.label}
          defaultType={ledgerTarget.type}
        />
      )}
    </PageShell>
  );
}

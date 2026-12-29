"use client";

import React, { useMemo, useState } from "react";
import {
  Building2,
  IndianRupee,
  CalendarClock,
  Plus,
  TrendingUp,
  Wallet,
  Users,
  LayoutGrid,
  Table2,
  Pencil,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useThrive } from "@/lib/data/store";
import type { CorporateDeal, CorporateStage, TrainingMode } from "@/types/domain";
import { computeEntityLedger, formatMoney, todayISO } from "@/lib/utils";
import { AnimatedTabs, GlassModal, PageShell } from "@/components/motion/primitives";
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

type CorpTab = "pipeline" | "financials" | "planner";

export default function CorporatePage() {
  const [tab, setTab] = useState<CorpTab>("pipeline");
  const [view, setView] = useState<"table" | "cards">("table");
  const {
    data,
    activeUser,
    canViewFinancials,
    addCorporateDeal,
    updateCorporateDeal,
    deleteCorporateDeal,
    moveCorporateDealStage,
  } = useThrive();
  const currency = data.settings.currency;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CorporateDeal | null>(null);
  const [ledgerTarget, setLedgerTarget] = useState<{
    id: string;
    label: string;
    type: "payment" | "expense";
  } | null>(null);

  const [coName, setCoName] = useState("");
  const [coIndustry, setCoIndustry] = useState("Manufacturing");
  const [coCity, setCoCity] = useState("Chennai");
  const [coContact, setCoContact] = useState("");
  const [coTopic, setCoTopic] = useState("Excel Automation & Power BI");
  const [coMode, setCoMode] = useState<TrainingMode>("hybrid");
  const [coPax, setCoPax] = useState("30");
  const [coValue, setCoValue] = useState("300000");
  const [coNotes, setCoNotes] = useState("");

  const ledgers = useMemo(
    () =>
      data.corporateDeals.map((d) => ({
        deal: d,
        ledger: computeEntityLedger(d.id, d.contractValue, data.financialEntries),
      })),
    [data.corporateDeals, data.financialEntries]
  );

  const totals = useMemo(() => {
    const contract = ledgers.reduce((s, x) => s + x.ledger.totalContract, 0);
    const received = ledgers.reduce((s, x) => s + x.ledger.received, 0);
    const expenses = ledgers.reduce((s, x) => s + x.ledger.expenses, 0);
    return {
      contract,
      received,
      pending: Math.max(0, contract - received),
      expenses,
      profit: contract - expenses,
      margin: contract > 0 ? Math.round(((contract - expenses) / contract) * 100) : 0,
    };
  }, [ledgers]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!coName.trim()) return;
    addCorporateDeal({
      companyName: coName.trim(),
      industry: coIndustry,
      city: coCity,
      contactName: coContact.trim() || "HR / L&D Head",
      contactRole: "L&D Manager",
      phone: "+91 —",
      topic: coTopic,
      mode: coMode,
      participants: Number(coPax) || 25,
      stage: "prospect",
      ownerId: activeUser.id,
      contractValue: Number(coValue) || 0,
      trainingDates: "TBD",
      progressPct: 0,
      nextFollowUpDate: todayISO(),
      notes: coNotes.trim(),
    });
    setCoName("");
    setCoContact("");
    setCoNotes("");
    setModalOpen(false);
    toast.success("Corporate account added");
  };

  return (
    <PageShell>
      <SectionHeader
        accentClass="from-[#D5A642] to-[#B68425]"
        title="Corporate Trainings"
        actions={
          <Button
            variant="gradient"
            gradientClass="from-[#D5A642] to-[#B68425]"
            size="sm"
            onClick={() => setModalOpen(true)}
          >
            <Plus className="h-3.5 w-3.5" />
            New Corporate Deal
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Corporate Pipeline"
          value={formatMoney(totals.contract, currency, true)}
          subtext={`${data.corporateDeals.length} accounts`}
          accentGradient="from-[#D5A642] to-[#B68425]"
          icon={<Wallet className="h-4 w-4" />}
          restricted={!canViewFinancials}
        />
        <KpiCard
          label="Collected"
          value={formatMoney(totals.received, currency, true)}
          subtext={`Pending ${formatMoney(totals.pending, currency, true)}`}
          accentGradient="from-[#174C3C] to-[#268C83]"
          icon={<IndianRupee className="h-4 w-4" />}
          restricted={!canViewFinancials}
        />
        <KpiCard
          label="Projected Profit"
          value={formatMoney(totals.profit, currency, true)}
          subtext={`Expenses ${formatMoney(totals.expenses, currency, true)}`}
          delta={`${totals.margin}%`}
          accentGradient="from-[#174C3C] to-[#2B7A78]"
          icon={<TrendingUp className="h-4 w-4" />}
          restricted={!canViewFinancials}
        />
        <KpiCard
          label="Participants"
          value={`${data.corporateDeals.reduce((s, d) => s + d.participants, 0)}`}
          subtext={`${data.corporateDeals.filter((d) => d.stage === "delivering").length} live`}
          accentGradient="from-[#268C83] to-[#174C3C]"
          icon={<Users className="h-4 w-4" />}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <AnimatedTabs<CorpTab>
          layoutId="corp-tabs"
          accentClass="from-[#D5A642] to-[#B68425]"
          value={tab}
          onChange={setTab}
          options={[
            { value: "pipeline", label: "B2B Pipeline", badge: data.corporateDeals.length, icon: <Building2 className="h-3.5 w-3.5" /> },
            { value: "financials", label: "Payments & Profit", icon: <IndianRupee className="h-3.5 w-3.5" /> },
            { value: "planner", label: "Daily Planner", icon: <CalendarClock className="h-3.5 w-3.5" /> },
          ]}
        />

        {tab === "pipeline" && (
          <ViewToggle
            value={view}
            onChange={(v) => setView(v as "table" | "cards")}
            options={[
              { value: "table", label: "Table", icon: <Table2 className="h-3.5 w-3.5" /> },
              { value: "cards", label: "Cards", icon: <LayoutGrid className="h-3.5 w-3.5" /> },
            ]}
          />
        )}
      </div>

      {/* TABLE VIEW */}
      {tab === "pipeline" && view === "table" && (
        <GlassCard className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left">
              <thead className="border-b border-[#E8E5DA] bg-[#F7F5EF] text-[11px] font-semibold tracking-[0.04em] text-[#75847B] uppercase">
                <tr>
                  <th className="px-5 py-3">Company &amp; Industry</th>
                  <th className="px-3 py-3">Topic &amp; Mode</th>
                  <th className="px-3 py-3">HR / L&amp;D Contact</th>
                  <th className="px-3 py-3 text-right">Pax</th>
                  <th className="px-3 py-3">Dates</th>
                  <th className="px-3 py-3">Stage</th>
                  {canViewFinancials && <th className="px-3 py-3 text-right">Value</th>}
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EDE4] text-[13px]">
                {ledgers.map(({ deal, ledger }) => {
                  const owner = data.team.find((m) => m.id === deal.ownerId);
                  return (
                    <tr key={deal.id} className="transition-colors hover:bg-[#FAF9F4]">
                      <td className="cursor-pointer px-5 py-3.5" onClick={() => setEditing({ ...deal })}>
                        <p className="font-semibold text-[#1E2C27] hover:text-[#174C3C]">
                          {deal.companyName}
                        </p>
                        <p className="text-[11.5px] text-[#75847B]">
                          {deal.industry} • {deal.city}
                        </p>
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="text-[12.5px] font-medium text-[#1E2C27]">{deal.topic}</p>
                        <Badge className="mt-1 bg-[#FBF4E2] text-[#7A5915] capitalize">
                          {deal.mode.replace("_", " ")}
                        </Badge>
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="text-[12.5px] font-medium text-[#1E2C27]">{deal.contactName}</p>
                        <p className="tabular text-[11px] text-[#75847B]">{deal.phone}</p>
                      </td>
                      <td className="tabular px-3 py-3.5 text-right font-medium text-[#55665D]">
                        {deal.participants}
                      </td>
                      <td className="tabular px-3 py-3.5 text-[12px] text-[#55665D]">
                        {deal.trainingDates}
                      </td>
                      <td className="px-3 py-3.5">
                        <Select
                          className="w-36 py-1.5 text-[12px]"
                          value={deal.stage}
                          onChange={(e) => {
                            moveCorporateDealStage(deal.id, e.target.value as CorporateStage);
                            toast.success("Stage updated");
                          }}
                        >
                          <option value="prospect">Prospect</option>
                          <option value="contacted">Contacted</option>
                          <option value="needs_analysis">Needs Analysis</option>
                          <option value="proposal">Proposal</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="delivering">Delivering</option>
                          <option value="completed">Completed ✓</option>
                          <option value="lost">Lost</option>
                        </Select>
                      </td>
                      {canViewFinancials && (
                        <td className="tabular px-3 py-3.5 text-right font-semibold text-[#174C3C]">
                          {formatMoney(ledger.totalContract, currency)}
                        </td>
                      )}
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditing({ ...deal })}
                            className="cursor-pointer rounded-lg border border-[#E8E5DA] bg-white p-1.5 text-[#55665D] hover:border-[#174C3C] hover:text-[#174C3C]"
                            aria-label="Edit deal"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          {owner && (
                            <Avatar initials={owner.avatarInitials} color={owner.avatarColor} size="xs" title={owner.name} />
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {/* CARDS VIEW */}
      {tab === "pipeline" && view === "cards" && (
        <div className="grid gap-4 md:grid-cols-2">
          {ledgers.map(({ deal, ledger }) => {
            const owner = data.team.find((m) => m.id === deal.ownerId);
            return (
              <GlassCard key={deal.id} className="space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge className="bg-[#FBF4E2] text-[#7A5915]">{deal.industry}</Badge>
                      <Badge className="bg-[#F0EDE4] text-[#55665D] capitalize">{deal.mode.replace("_", " ")}</Badge>
                    </div>
                    <h3
                      onClick={() => setEditing({ ...deal })}
                      className="mt-2 cursor-pointer text-[15px] font-semibold text-[#1E2C27] hover:text-[#174C3C]"
                    >
                      {deal.companyName}
                    </h3>
                    <p className="text-[12px] font-medium text-[#7A5915]">{deal.topic}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Select
                      className="w-32 py-1.5 text-xs"
                      value={deal.stage}
                      onChange={(e) => {
                        moveCorporateDealStage(deal.id, e.target.value as CorporateStage);
                        toast.success("Stage updated");
                      }}
                    >
                      <option value="prospect">Prospect</option>
                      <option value="contacted">Contacted</option>
                      <option value="needs_analysis">Needs Analysis</option>
                      <option value="proposal">Proposal</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="delivering">Delivering</option>
                      <option value="completed">Completed ✓</option>
                      <option value="lost">Lost</option>
                    </Select>
                    <button
                      type="button"
                      onClick={() => setEditing({ ...deal })}
                      className="cursor-pointer rounded-lg border border-[#E8E5DA] bg-white p-1.5 text-[#55665D]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-[12px] text-[#75847B]">
                  <span>{deal.city}</span>
                  <span>• {deal.participants} participants</span>
                  <span>• {deal.trainingDates}</span>
                </div>
                {deal.progressPct > 0 && (
                  <div>
                    <div className="mb-1 flex justify-between text-[12px] font-medium">
                      <span className="text-[#75847B]">Delivery</span>
                      <span className="tabular text-[#7A5915]">{deal.progressPct}%</span>
                    </div>
                    <ProgressBar value={deal.progressPct} gradientClass="from-[#D5A642] to-[#D97745]" />
                  </div>
                )}
                <p className="rounded-xl bg-[#F7F5EF] px-3 py-2 text-[12px] text-[#55665D]">
                  {deal.notes}
                </p>
                <div className="flex items-center justify-between border-t border-[#F0EDE4] pt-3 text-[12px]">
                  <div className="flex items-center gap-2 text-[#55665D]">
                    {owner && <Avatar initials={owner.avatarInitials} color={owner.avatarColor} size="xs" />}
                    <span className="font-medium">{deal.contactName}</span>
                  </div>
                  {canViewFinancials && (
                    <span className="tabular font-semibold text-[#174C3C]">
                      {formatMoney(ledger.totalContract, currency, true)}
                    </span>
                  )}
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {tab === "financials" &&
        (canViewFinancials ? (
          <GlassCard className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left">
                <thead className="border-b border-[#E8E5DA] bg-[#F7F5EF] text-[11px] font-semibold tracking-[0.04em] text-[#75847B] uppercase">
                  <tr>
                    <th className="px-5 py-3">Company</th>
                    <th className="px-3 py-3 text-right">Fee</th>
                    <th className="px-3 py-3 text-right">Received</th>
                    <th className="px-3 py-3 text-right">Pending</th>
                    <th className="px-3 py-3 text-right">Expenses</th>
                    <th className="px-3 py-3 text-right">Profit</th>
                    <th className="px-4 py-3 text-right">Log</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EDE4] text-[13px]">
                  {ledgers.map(({ deal, ledger }) => (
                    <tr key={deal.id} className="hover:bg-[#FAF9F4]">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#1E2C27]">{deal.companyName}</p>
                        <p className="text-[11px] text-[#75847B]">{deal.topic}</p>
                      </td>
                      <td className="tabular px-3 py-3.5 text-right font-semibold">{formatMoney(ledger.totalContract, currency)}</td>
                      <td className="tabular px-3 py-3.5 text-right font-semibold text-[#174C3C]">{formatMoney(ledger.received, currency)}</td>
                      <td className="tabular px-3 py-3.5 text-right font-semibold text-[#9A4A22]">{formatMoney(ledger.pending, currency)}</td>
                      <td className="tabular px-3 py-3.5 text-right text-[#B85C5C]">{formatMoney(ledger.expenses, currency)}</td>
                      <td className="tabular px-3 py-3.5 text-right font-semibold text-[#174C3C]">
                        {formatMoney(ledger.projectedProfit, currency)} ({ledger.marginPct}%)
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex gap-1.5">
                          <Button
                            size="xs"
                            variant="gradient"
                            gradientClass="from-[#174C3C] to-[#268C83]"
                            onClick={() => setLedgerTarget({ id: deal.id, label: deal.companyName, type: "payment" })}
                          >
                            + Pay
                          </Button>
                          <Button
                            size="xs"
                            variant="secondary"
                            onClick={() => setLedgerTarget({ id: deal.id, label: deal.companyName, type: "expense" })}
                          >
                            − Exp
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
          <GlassCard className="py-12 text-center text-sm font-medium text-[#75847B]">
            Corporate financials are restricted.
          </GlassCard>
        ))}

      {tab === "planner" && (
        <SegmentDailyPlanner
          segment="corporate"
          title="Corporate Trainings Daily Planner"
          accentGradient="from-[#D5A642] to-[#B68425]"
        />
      )}

      {/* Edit Corporate Deal Modal */}
      <GlassModal open={Boolean(editing)} onClose={() => setEditing(null)} title="Edit Corporate Deal" maxWidth="max-w-2xl">
        {editing && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateCorporateDeal(editing.id, editing);
              toast.success("Corporate deal updated");
              setEditing(null);
            }}
            className="space-y-4"
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Company Name" className="sm:col-span-2">
                <Input value={editing.companyName} onChange={(e) => setEditing({ ...editing, companyName: e.target.value })} required />
              </Field>
              <Field label="City">
                <Input value={editing.city} onChange={(e) => setEditing({ ...editing, city: e.target.value })} />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Industry">
                <Input value={editing.industry} onChange={(e) => setEditing({ ...editing, industry: e.target.value })} />
              </Field>
              <Field label="Training Topic">
                <Input value={editing.topic} onChange={(e) => setEditing({ ...editing, topic: e.target.value })} />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Contact">
                <Input value={editing.contactName} onChange={(e) => setEditing({ ...editing, contactName: e.target.value })} />
              </Field>
              <Field label="Phone">
                <Input value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} />
              </Field>
              <Field label="Mode">
                <Select value={editing.mode} onChange={(e) => setEditing({ ...editing, mode: e.target.value as TrainingMode })}>
                  <option value="hybrid">Hybrid</option>
                  <option value="in_office">On-Site / Office</option>
                  <option value="online">Online</option>
                </Select>
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-4">
              <Field label="Participants">
                <Input type="number" value={editing.participants} onChange={(e) => setEditing({ ...editing, participants: Number(e.target.value) })} />
              </Field>
              <Field label="Value (INR)">
                <Input type="number" value={editing.contractValue} onChange={(e) => setEditing({ ...editing, contractValue: Number(e.target.value) })} />
              </Field>
              <Field label="Dates">
                <Input value={editing.trainingDates} onChange={(e) => setEditing({ ...editing, trainingDates: e.target.value })} />
              </Field>
              <Field label="Progress %">
                <Input type="number" min="0" max="100" value={editing.progressPct} onChange={(e) => setEditing({ ...editing, progressPct: Number(e.target.value) })} />
              </Field>
            </div>
            <Field label="Notes">
              <Textarea rows={3} value={editing.notes} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} />
            </Field>
            <div className="flex items-center justify-between border-t border-[#E8E5DA] pt-4">
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => {
                  deleteCorporateDeal(editing.id);
                  setEditing(null);
                  toast.info("Corporate deal deleted");
                }}
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </Button>
              <div className="flex gap-2">
                <Button type="button" variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
                <Button type="submit">Save Changes</Button>
              </div>
            </div>
          </form>
        )}
      </GlassModal>

      <GlassModal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Corporate Account">
        <form onSubmit={handleAdd} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Company Name"><Input value={coName} onChange={(e) => setCoName(e.target.value)} required /></Field>
            <Field label="Industry"><Input value={coIndustry} onChange={(e) => setCoIndustry(e.target.value)} /></Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="City"><Input value={coCity} onChange={(e) => setCoCity(e.target.value)} /></Field>
            <Field label="HR / L&D Contact"><Input value={coContact} onChange={(e) => setCoContact(e.target.value)} /></Field>
          </div>
          <Field label="Training Topic"><Input value={coTopic} onChange={(e) => setCoTopic(e.target.value)} /></Field>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Mode">
              <Select value={coMode} onChange={(e) => setCoMode(e.target.value as TrainingMode)}>
                <option value="hybrid">Hybrid</option>
                <option value="in_office">On-Site / Office</option>
                <option value="online">Online</option>
              </Select>
            </Field>
            <Field label="Participants"><Input type="number" value={coPax} onChange={(e) => setCoPax(e.target.value)} /></Field>
            <Field label="Value (INR)"><Input type="number" value={coValue} onChange={(e) => setCoValue(e.target.value)} /></Field>
          </div>
          <Field label="Notes"><Textarea rows={2} value={coNotes} onChange={(e) => setCoNotes(e.target.value)} /></Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Account</Button>
          </div>
        </form>
      </GlassModal>

      {ledgerTarget && (
        <FinancialEntryModal
          open={Boolean(ledgerTarget)}
          onClose={() => setLedgerTarget(null)}
          segment="corporate"
          entityId={ledgerTarget.id}
          entityLabel={ledgerTarget.label}
          defaultType={ledgerTarget.type}
        />
      )}
    </PageShell>
  );
}

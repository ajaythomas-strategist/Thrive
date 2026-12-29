"use client";

import React, { useMemo, useState } from "react";
import {
  Briefcase,
  IndianRupee,
  CalendarClock,
  Plus,
  TrendingUp,
  Wallet,
  CheckCircle2,
  LayoutGrid,
  Table2,
  Pencil,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useThrive } from "@/lib/data/store";
import type { ClientProject, ClientProjectStage } from "@/types/domain";
import { computeEntityLedger, formatMoney, formatShortDate, todayISO } from "@/lib/utils";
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

type ProjectsTab = "delivery" | "financials" | "planner";

export default function ClientProjectsPage() {
  const [tab, setTab] = useState<ProjectsTab>("delivery");
  const [view, setView] = useState<"table" | "cards">("table");
  const {
    data,
    activeUser,
    canViewFinancials,
    addClientProject,
    updateClientProject,
    deleteClientProject,
    moveClientProjectStage,
  } = useThrive();
  const currency = data.settings.currency;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ClientProject | null>(null);
  const [ledgerTarget, setLedgerTarget] = useState<{
    id: string;
    label: string;
    type: "payment" | "expense";
  } | null>(null);

  const [cClient, setCClient] = useState("");
  const [cTitle, setCTitle] = useState("");
  const [cService, setCService] = useState<ClientProject["serviceType"]>("Power BI Dashboard");
  const [cContact, setCContact] = useState("");
  const [cPhone, setCPhone] = useState("");
  const [cVal, setCVal] = useState("240000");
  const [cDue, setCDue] = useState("2027-02-10");
  const [cNotes, setCNotes] = useState("");

  const ledgers = useMemo(
    () =>
      data.clientProjects.map((proj) => ({
        proj,
        ledger: computeEntityLedger(proj.id, proj.contractValue, data.financialEntries),
      })),
    [data.clientProjects, data.financialEntries]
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

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cClient.trim() || !cTitle.trim()) return;
    addClientProject({
      clientName: cClient.trim(),
      projectTitle: cTitle.trim(),
      serviceType: cService,
      contactName: cContact.trim() || "Client Lead",
      phone: cPhone.trim() || "+91 —",
      stage: "lead",
      ownerId: activeUser.id,
      contractValue: Number(cVal) || 0,
      progressPct: 0,
      dueDate: cDue,
      nextFollowUpDate: todayISO(),
      milestonesTotal: 4,
      milestonesDone: 0,
      notes: cNotes.trim(),
    });
    setCClient("");
    setCTitle("");
    setCContact("");
    setCPhone("");
    setCNotes("");
    setModalOpen(false);
    toast.success("Client project added");
  };

  return (
    <PageShell>
      <SectionHeader
        accentClass="from-[#268C83] to-[#1D5D5B]"
        title="Client Projects"
        actions={
          <Button
            variant="gradient"
            gradientClass="from-[#268C83] to-[#174C3C]"
            size="sm"
            onClick={() => setModalOpen(true)}
          >
            <Plus className="h-3.5 w-3.5" />
            New Client Project
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Project Pipeline"
          value={formatMoney(totals.contract, currency, true)}
          subtext={`${data.clientProjects.length} projects`}
          accentGradient="from-[#268C83] to-[#1D5D5B]"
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
          label="Active Delivery"
          value={`${data.clientProjects.filter((p) => ["in_progress", "review"].includes(p.stage)).length}`}
          subtext={`${data.clientProjects.filter((p) => p.stage === "delivered" || p.stage === "closed").length} delivered`}
          accentGradient="from-[#D97745] to-[#D5A642]"
          icon={<Briefcase className="h-4 w-4" />}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <AnimatedTabs<ProjectsTab>
          layoutId="client-projects-tabs"
          accentClass="from-[#268C83] to-[#174C3C]"
          value={tab}
          onChange={setTab}
          options={[
            { value: "delivery", label: "Pipeline & Delivery", badge: data.clientProjects.length, icon: <Briefcase className="h-3.5 w-3.5" /> },
            { value: "financials", label: "Payments & Profit", icon: <IndianRupee className="h-3.5 w-3.5" /> },
            { value: "planner", label: "Daily Planner", icon: <CalendarClock className="h-3.5 w-3.5" /> },
          ]}
        />

        {tab === "delivery" && (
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
      {tab === "delivery" && view === "table" && (
        <GlassCard className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left">
              <thead className="border-b border-[#E8E5DA] bg-[#F7F5EF] text-[11px] font-semibold tracking-[0.04em] text-[#75847B] uppercase">
                <tr>
                  <th className="px-5 py-3">Client &amp; Project</th>
                  <th className="px-3 py-3">Service</th>
                  <th className="px-3 py-3">Contact</th>
                  <th className="px-3 py-3">Stage</th>
                  <th className="px-3 py-3 w-40">Progress</th>
                  <th className="px-3 py-3">Due</th>
                  {canViewFinancials && <th className="px-3 py-3 text-right">Value</th>}
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EDE4] text-[13px]">
                {ledgers.map(({ proj, ledger }) => {
                  const owner = data.team.find((m) => m.id === proj.ownerId);
                  return (
                    <tr key={proj.id} className="transition-colors hover:bg-[#FAF9F4]">
                      <td className="cursor-pointer px-5 py-3.5" onClick={() => setEditing({ ...proj })}>
                        <p className="font-semibold text-[#1E2C27] hover:text-[#174C3C]">
                          {proj.projectTitle}
                        </p>
                        <p className="text-[11.5px] text-[#75847B]">{proj.clientName}</p>
                      </td>
                      <td className="px-3 py-3.5">
                        <Badge className="bg-[#E6F2F0] text-[#1D6D66]">{proj.serviceType}</Badge>
                      </td>
                      <td className="px-3 py-3.5">
                        <p className="text-[12.5px] font-medium text-[#1E2C27]">{proj.contactName}</p>
                        <p className="tabular text-[11px] text-[#75847B]">{proj.phone}</p>
                      </td>
                      <td className="px-3 py-3.5">
                        <Select
                          className="w-36 py-1.5 text-[12px]"
                          value={proj.stage}
                          onChange={(e) => {
                            moveClientProjectStage(proj.id, e.target.value as ClientProjectStage);
                            toast.success("Stage updated");
                          }}
                        >
                          <option value="lead">Lead</option>
                          <option value="discovery">Discovery</option>
                          <option value="proposal">Proposal</option>
                          <option value="negotiation">Negotiation</option>
                          <option value="in_progress">In Progress</option>
                          <option value="review">Review</option>
                          <option value="delivered">Delivered ✓</option>
                          <option value="closed">Closed</option>
                          <option value="lost">Lost</option>
                        </Select>
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="mb-1 flex justify-between text-[11px] font-medium">
                          <span className="tabular text-[#75847B]">
                            {proj.milestonesDone}/{proj.milestonesTotal}
                          </span>
                          <span className="tabular text-[#174C3C]">{proj.progressPct}%</span>
                        </div>
                        <ProgressBar value={proj.progressPct} gradientClass="from-[#268C83] to-[#174C3C]" />
                      </td>
                      <td className="tabular px-3 py-3.5 text-[12px] text-[#55665D]">
                        {formatShortDate(proj.dueDate)}
                      </td>
                      {canViewFinancials && (
                        <td className="tabular px-3 py-3.5 text-right font-semibold text-[#174C3C]">
                          {formatMoney(ledger.totalContract, currency)}
                        </td>
                      )}
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            size="xs"
                            variant="secondary"
                            disabled={proj.milestonesDone >= proj.milestonesTotal}
                            onClick={() => {
                              const next = proj.milestonesDone + 1;
                              const pct = Math.round((next / proj.milestonesTotal) * 100);
                              updateClientProject(proj.id, {
                                milestonesDone: next,
                                progressPct: pct,
                                stage: next >= proj.milestonesTotal ? "delivered" : "in_progress",
                              });
                              toast.success(`Milestone ${next}/${proj.milestonesTotal} done`);
                            }}
                          >
                            +1
                          </Button>
                          <button
                            type="button"
                            onClick={() => setEditing({ ...proj })}
                            className="cursor-pointer rounded-lg border border-[#E8E5DA] bg-white p-1.5 text-[#55665D] hover:border-[#174C3C] hover:text-[#174C3C]"
                            aria-label="Edit project"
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
      {tab === "delivery" && view === "cards" && (
        <div className="grid gap-4 md:grid-cols-2">
          {ledgers.map(({ proj, ledger }) => {
            const owner = data.team.find((m) => m.id === proj.ownerId);
            return (
              <GlassCard key={proj.id} className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Badge className="bg-[#E6F2F0] text-[#1D6D66]">{proj.serviceType}</Badge>
                    <h3
                      onClick={() => setEditing({ ...proj })}
                      className="mt-2 cursor-pointer text-[15px] font-semibold text-[#1E2C27] hover:text-[#174C3C]"
                    >
                      {proj.projectTitle}
                    </h3>
                    <p className="text-[12px] text-[#75847B]">
                      {proj.clientName} • {proj.contactName}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Select
                      className="w-32 py-1.5 text-xs"
                      value={proj.stage}
                      onChange={(e) => {
                        moveClientProjectStage(proj.id, e.target.value as ClientProjectStage);
                        toast.success("Stage updated");
                      }}
                    >
                      <option value="lead">Lead</option>
                      <option value="discovery">Discovery</option>
                      <option value="proposal">Proposal</option>
                      <option value="negotiation">Negotiation</option>
                      <option value="in_progress">In Progress</option>
                      <option value="review">Review</option>
                      <option value="delivered">Delivered ✓</option>
                      <option value="closed">Closed</option>
                      <option value="lost">Lost</option>
                    </Select>
                    <button
                      type="button"
                      onClick={() => setEditing({ ...proj })}
                      className="cursor-pointer rounded-lg border border-[#E8E5DA] bg-white p-1.5 text-[#55665D] hover:border-[#174C3C]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[12px] font-medium">
                    <span className="text-[#75847B]">
                      Milestones ({proj.milestonesDone}/{proj.milestonesTotal})
                    </span>
                    <span className="tabular text-[#174C3C]">{proj.progressPct}%</span>
                  </div>
                  <ProgressBar value={proj.progressPct} gradientClass="from-[#268C83] to-[#174C3C]" />
                </div>
                <p className="rounded-xl bg-[#F7F5EF] px-3 py-2 text-[12px] text-[#55665D]">
                  {proj.notes}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F0EDE4] pt-3">
                  <div className="flex items-center gap-2 text-[12px] text-[#75847B]">
                    {owner && <Avatar initials={owner.avatarInitials} color={owner.avatarColor} size="xs" />}
                    <span className="tabular">Due {formatShortDate(proj.dueDate)}</span>
                    {canViewFinancials && (
                      <span className="tabular font-semibold text-[#174C3C]">
                        • {formatMoney(ledger.totalContract, currency, true)}
                      </span>
                    )}
                  </div>
                  <Button
                    size="xs"
                    variant="secondary"
                    disabled={proj.milestonesDone >= proj.milestonesTotal}
                    onClick={() => {
                      const next = proj.milestonesDone + 1;
                      const pct = Math.round((next / proj.milestonesTotal) * 100);
                      updateClientProject(proj.id, {
                        milestonesDone: next,
                        progressPct: pct,
                        stage: next >= proj.milestonesTotal ? "delivered" : "in_progress",
                      });
                      toast.success(`Milestone ${next}/${proj.milestonesTotal} done`);
                    }}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#268C83]" />
                    +1 Milestone
                  </Button>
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
                    <th className="px-5 py-3">Client / Project</th>
                    <th className="px-3 py-3 text-right">Value</th>
                    <th className="px-3 py-3 text-right">Received</th>
                    <th className="px-3 py-3 text-right">Pending</th>
                    <th className="px-3 py-3 text-right">Expenses</th>
                    <th className="px-3 py-3 text-right">Profit</th>
                    <th className="px-4 py-3 text-right">Log</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0EDE4] text-[13px]">
                  {ledgers.map(({ proj, ledger }) => (
                    <tr key={proj.id} className="hover:bg-[#FAF9F4]">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#1E2C27]">{proj.clientName}</p>
                        <p className="text-[11px] text-[#75847B]">{proj.projectTitle}</p>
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
                            onClick={() => setLedgerTarget({ id: proj.id, label: proj.clientName, type: "payment" })}
                          >
                            + Pay
                          </Button>
                          <Button
                            size="xs"
                            variant="secondary"
                            onClick={() => setLedgerTarget({ id: proj.id, label: proj.clientName, type: "expense" })}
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
            Client project financials are restricted.
          </GlassCard>
        ))}

      {tab === "planner" && (
        <SegmentDailyPlanner
          segment="projects"
          title="Client Projects Daily Planner"
          accentGradient="from-[#268C83] to-[#1D5D5B]"
        />
      )}

      {/* Edit Project Modal */}
      <GlassModal open={Boolean(editing)} onClose={() => setEditing(null)} title="Edit Client Project" maxWidth="max-w-2xl">
        {editing && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateClientProject(editing.id, editing);
              toast.success("Project updated");
              setEditing(null);
            }}
            className="space-y-4"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Client Company">
                <Input value={editing.clientName} onChange={(e) => setEditing({ ...editing, clientName: e.target.value })} required />
              </Field>
              <Field label="Service Type">
                <Select value={editing.serviceType} onChange={(e) => setEditing({ ...editing, serviceType: e.target.value as ClientProject["serviceType"] })}>
                  <option value="Power BI Dashboard">Power BI Dashboard</option>
                  <option value="Excel Automation">Excel Automation</option>
                  <option value="SQL / ETL Pipeline">SQL / ETL Pipeline</option>
                  <option value="Reports Automation">Reports Automation</option>
                  <option value="Custom Analytics">Custom Analytics</option>
                </Select>
              </Field>
            </div>
            <Field label="Project Title">
              <Input value={editing.projectTitle} onChange={(e) => setEditing({ ...editing, projectTitle: e.target.value })} required />
            </Field>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Contact">
                <Input value={editing.contactName} onChange={(e) => setEditing({ ...editing, contactName: e.target.value })} />
              </Field>
              <Field label="Phone">
                <Input value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} />
              </Field>
              <Field label="Owner">
                <Select value={editing.ownerId} onChange={(e) => setEditing({ ...editing, ownerId: e.target.value })}>
                  {data.team.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </Select>
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-4">
              <Field label="Value (INR)">
                <Input type="number" value={editing.contractValue} onChange={(e) => setEditing({ ...editing, contractValue: Number(e.target.value) })} />
              </Field>
              <Field label="Done Milestones">
                <Input type="number" value={editing.milestonesDone} onChange={(e) => setEditing({ ...editing, milestonesDone: Number(e.target.value) })} />
              </Field>
              <Field label="Total Milestones">
                <Input type="number" value={editing.milestonesTotal} onChange={(e) => setEditing({ ...editing, milestonesTotal: Number(e.target.value) })} />
              </Field>
              <Field label="Due Date">
                <Input type="date" value={editing.dueDate} onChange={(e) => setEditing({ ...editing, dueDate: e.target.value })} />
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
                  deleteClientProject(editing.id);
                  setEditing(null);
                  toast.info("Project deleted");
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

      <GlassModal open={modalOpen} onClose={() => setModalOpen(false)} title="New Client Project">
        <form onSubmit={handleCreate} className="space-y-3.5">
          <Field label="Client Company"><Input value={cClient} onChange={(e) => setCClient(e.target.value)} required /></Field>
          <Field label="Project Title"><Input value={cTitle} onChange={(e) => setCTitle(e.target.value)} required placeholder="e.g., Executive Finance Power BI Suite" /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Service Type">
              <Select value={cService} onChange={(e) => setCService(e.target.value as ClientProject["serviceType"])}>
                <option value="Power BI Dashboard">Power BI Dashboard</option>
                <option value="Excel Automation">Excel Automation</option>
                <option value="SQL / ETL Pipeline">SQL / ETL Pipeline</option>
                <option value="Reports Automation">Reports Automation</option>
                <option value="Custom Analytics">Custom Analytics</option>
              </Select>
            </Field>
            <Field label="Contact Person"><Input value={cContact} onChange={(e) => setCContact(e.target.value)} /></Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Phone"><Input value={cPhone} onChange={(e) => setCPhone(e.target.value)} /></Field>
            <Field label="Value (INR)"><Input type="number" value={cVal} onChange={(e) => setCVal(e.target.value)} /></Field>
            <Field label="Due Date"><Input type="date" value={cDue} onChange={(e) => setCDue(e.target.value)} /></Field>
          </div>
          <Field label="Notes"><Textarea rows={2} value={cNotes} onChange={(e) => setCNotes(e.target.value)} /></Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Create Project</Button>
          </div>
        </form>
      </GlassModal>

      {ledgerTarget && (
        <FinancialEntryModal
          open={Boolean(ledgerTarget)}
          onClose={() => setLedgerTarget(null)}
          segment="projects"
          entityId={ledgerTarget.id}
          entityLabel={ledgerTarget.label}
          defaultType={ledgerTarget.type}
        />
      )}
    </PageShell>
  );
}

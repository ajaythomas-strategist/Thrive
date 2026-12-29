"use client";

import React, { useState } from "react";
import {
  Sliders,
  BookOpen,
  Building,
  Radio,
  Plus,
  Trash2,
  RotateCcw,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { useThrive } from "@/lib/data/store";
import type { ChannelMaster, CourseMaster, CurrencyCode } from "@/types/domain";
import { CURRENCY_OPTIONS, formatMoney } from "@/lib/utils";
import { AnimatedTabs, GlassModal, PageShell } from "@/components/motion/primitives";
import {
  Badge,
  Button,
  Field,
  GlassCard,
  Input,
  SectionHeader,
  Select,
} from "@/components/ui/glass";

type SettingsTab = "general" | "courses" | "departments" | "channels";

export default function SettingsPage() {
  const [tab, setTab] = useState<SettingsTab>("general");
  const {
    data,
    isAdmin,
    updateSettings,
    resetDemoData,
    addCourseMaster,
    updateCourseMaster,
    deleteCourseMaster,
    addDepartmentMaster,
    deleteDepartmentMaster,
    addChannelMaster,
    deleteChannelMaster,
  } = useThrive();

  const [clearModalOpen, setClearModalOpen] = useState(false);
  const [clearMasters, setClearMasters] = useState(false);
  const [clearing, setClearing] = useState(false);

  // Course Master form
  const [cName, setCName] = useState("");
  const [cCode, setCCode] = useState("");
  const [cCat, setCCat] = useState<CourseMaster["category"]>("Analytics");
  const [cHours, setCHours] = useState("24");
  const [cFee, setCFee] = useState("7500");

  // Dept Master form
  const [dName, setDName] = useState("");
  const [dShort, setDShort] = useState("");

  // Channel Master form
  const [chName, setChName] = useState("");
  const [chType, setChType] = useState<ChannelMaster["type"]>("Social");

  return (
    <PageShell>
      <SectionHeader
        title="Settings & Masters"
        actions={
          <Button
            variant="secondary"
            size="sm"
            disabled={!isAdmin}
            onClick={() => {
              setClearMasters(false);
              setClearModalOpen(true);
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Clear All Data
          </Button>
        }
      />

      <GlassModal
        open={clearModalOpen}
        onClose={() => setClearModalOpen(false)}
        title="Clear Workspace Data"
        subtitle="Empties records without restoring default dummy data"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-[#F0D7D7] bg-[#F8ECEC] p-3.5 text-[12.5px] text-[#7D3636]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B85C5C]" />
            <div className="space-y-1">
              <p className="font-semibold">This permanently deletes all records from your workspace.</p>
              <p className="text-[12px] text-[#944444]">
                Clears Projects, Tasks, Calendar blocks, Colleges, Batches, YoY Renewals, Courses, Client Projects, Corporate, Financials, Campaigns &amp; Social Posts. Your <strong>Team, Admin access, Settings &amp; Currency</strong> are kept safe.
              </p>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#E8E5DA] bg-white p-3 text-[12.5px] font-medium text-[#1E2C27]">
            <input
              type="checkbox"
              checked={clearMasters}
              onChange={(e) => setClearMasters(e.target.checked)}
              className="h-4 w-4 accent-[#B85C5C]"
            />
            <span>
              Also clear Course ({data.coursesMaster.length}), Department ({data.departmentsMaster.length}) &amp; Channel ({data.channelsMaster.length}) Masters
            </span>
          </label>

          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={clearing}
              onClick={() => setClearModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              disabled={clearing}
              onClick={async () => {
                setClearing(true);
                const res = await resetDemoData({ includeMasters: clearMasters });
                setClearing(false);
                if (!res.ok) {
                  toast.error(res.error || "Failed to clear data in database");
                  return;
                }
                setClearModalOpen(false);
                toast.success(
                  clearMasters
                    ? "All records and masters cleared from database"
                    : "All workspace records cleared from database"
                );
              }}
            >
              <Trash2 className="h-4 w-4" />
              {clearing ? "Clearing..." : "Clear Data"}
            </Button>
          </div>
        </div>
      </GlassModal>

      <AnimatedTabs<SettingsTab>
        layoutId="settings-tabs"
        value={tab}
        onChange={setTab}
        options={[
          { value: "general", label: "Workspace & Currency", icon: <Sliders className="h-4 w-4" /> },
          { value: "courses", label: "Course Master", badge: data.coursesMaster.length, icon: <BookOpen className="h-4 w-4" /> },
          { value: "departments", label: "Department Master", badge: data.departmentsMaster.length, icon: <Building className="h-4 w-4" /> },
          { value: "channels", label: "Channel Master", badge: data.channelsMaster.length, icon: <Radio className="h-4 w-4" /> },
        ]}
      />

      {/* GENERAL */}
      {tab === "general" && (
        <GlassCard className="max-w-2xl space-y-5">
          <Field label="Workspace / Company Name">
            <Input
              value={data.settings.workspaceName}
              onChange={(e) => updateSettings({ workspaceName: e.target.value })}
            />
          </Field>
          <Field label="Tagline">
            <Input
              value={data.settings.companyTagline}
              onChange={(e) => updateSettings({ companyTagline: e.target.value })}
            />
          </Field>
          <Field label="Display Currency (Default INR ₹ — Live Across All Screens)">
            <Select
              value={data.settings.currency}
              onChange={(e) => {
                const code = e.target.value as CurrencyCode;
                updateSettings({ currency: code });
                toast.success(`Currency switched to ${code}`);
              }}
            >
              {CURRENCY_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </Field>
          <div className="rounded-2xl bg-indigo-500/8 p-4 text-xs text-slate-700">
            <p className="font-bold text-indigo-900">Live Formatting Preview</p>
            <p className="tabular mt-1 text-lg font-semibold text-indigo-700">
              {formatMoney(285000, data.settings.currency)} &nbsp;•&nbsp;{" "}
              {formatMoney(1425000, data.settings.currency, true)}
            </p>
          </div>
        </GlassCard>
      )}

      {/* COURSE MASTER */}
      {tab === "courses" && (
        <div className="space-y-4">
          <GlassCard>
            <h3 className="text-sm font-semibold text-slate-900">Add New Course to Master</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!cName.trim()) return;
                addCourseMaster({
                  name: cName.trim(),
                  code: cCode.trim().toUpperCase() || `CRS-${Math.floor(100 + Math.random() * 899)}`,
                  category: cCat,
                  defaultDurationHours: Number(cHours) || 24,
                  defaultFee: Number(cFee) || 5000,
                  color: "#174C3C",
                  active: true,
                });
                setCName("");
                setCCode("");
                toast.success("Course added to Master Catalog");
              }}
              className="mt-3 grid gap-2.5 sm:grid-cols-12"
            >
              <div className="sm:col-span-4">
                <Input placeholder="Course Name (e.g., Fabric & Power BI)" value={cName} onChange={(e) => setCName(e.target.value)} required />
              </div>
              <div className="sm:col-span-2">
                <Input placeholder="Code (PBI-401)" value={cCode} onChange={(e) => setCCode(e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <Select value={cCat} onChange={(e) => setCCat(e.target.value as CourseMaster["category"])}>
                  <option value="Analytics">Analytics</option>
                  <option value="BI & Visualization">BI &amp; Viz</option>
                  <option value="Automation">Automation</option>
                  <option value="Programming">Programming</option>
                  <option value="Office">Office</option>
                </Select>
              </div>
              <div className="sm:col-span-1">
                <Input type="number" placeholder="Hrs" value={cHours} onChange={(e) => setCHours(e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <Input type="number" placeholder="Default Fee" value={cFee} onChange={(e) => setCFee(e.target.value)} />
              </div>
              <div className="sm:col-span-1">
                <Button type="submit" className="w-full px-2">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </GlassCard>

          <GlassCard className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-slate-900/8 bg-slate-50/70 text-[11px] font-semibold text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3">Course</th>
                    <th className="px-3 py-3">Category</th>
                    <th className="px-3 py-3">Hours</th>
                    <th className="px-3 py-3">Default Fee</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/6">
                  {data.coursesMaster.map((c) => (
                    <tr key={c.id} className="hover:bg-white/70">
                      <td className="px-5 py-3">
                        <p className="font-bold text-slate-900">{c.name}</p>
                        <p className="font-mono text-[11px] text-slate-400">{c.code}</p>
                      </td>
                      <td className="px-3 py-3">
                        <Badge className="bg-indigo-500/12 text-indigo-700">{c.category}</Badge>
                      </td>
                      <td className="tabular px-3 py-3 text-xs font-semibold">{c.defaultDurationHours}h</td>
                      <td className="tabular px-3 py-3 text-xs font-bold text-emerald-700">
                        {formatMoney(c.defaultFee, data.settings.currency)}
                      </td>
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          onClick={() => updateCourseMaster(c.id, { active: !c.active })}
                          className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            c.active
                              ? "bg-emerald-500/15 text-emerald-700"
                              : "bg-slate-200 text-slate-500"
                          }`}
                        >
                          {c.active ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            deleteCourseMaster(c.id);
                            toast.info("Removed course");
                          }}
                          className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </div>
      )}

      {/* DEPARTMENT MASTER */}
      {tab === "departments" && (
        <div className="space-y-4">
          <GlassCard>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!dName.trim() || !dShort.trim()) return;
                addDepartmentMaster({ name: dName.trim(), shortCode: dShort.trim(), active: true });
                setDName("");
                setDShort("");
                toast.success("Department added");
              }}
              className="grid gap-2.5 sm:grid-cols-12"
            >
              <div className="sm:col-span-6">
                <Input placeholder="Full Name (e.g., Business Analytics)" value={dName} onChange={(e) => setDName(e.target.value)} required />
              </div>
              <div className="sm:col-span-4">
                <Input placeholder="Short Code (e.g., BA)" value={dShort} onChange={(e) => setDShort(e.target.value)} required />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" className="w-full"><Plus className="h-4 w-4" /> Add</Button>
              </div>
            </form>
          </GlassCard>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {data.departmentsMaster.map((d) => (
              <GlassCard key={d.id} className="flex items-center justify-between p-4">
                <div>
                  <Badge className="bg-blue-500/12 text-blue-700">{d.shortCode}</Badge>
                  <p className="mt-1.5 text-xs font-bold text-slate-800">{d.name}</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteDepartmentMaster(d.id)}
                  className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* CHANNEL MASTER */}
      {tab === "channels" && (
        <div className="space-y-4">
          <GlassCard>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!chName.trim()) return;
                addChannelMaster({
                  name: chName.trim(),
                  type: chType,
                  color: "#D97745",
                  active: true,
                });
                setChName("");
                toast.success("Channel added");
              }}
              className="grid gap-2.5 sm:grid-cols-12"
            >
              <div className="sm:col-span-6">
                <Input placeholder="Channel Name (e.g., Campus Ambassadors)" value={chName} onChange={(e) => setChName(e.target.value)} required />
              </div>
              <div className="sm:col-span-4">
                <Select value={chType} onChange={(e) => setChType(e.target.value as ChannelMaster["type"])}>
                  <option value="Social">Social</option>
                  <option value="Paid">Paid</option>
                  <option value="Outbound">Outbound</option>
                  <option value="Organic">Organic</option>
                  <option value="Events">Events</option>
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" className="w-full"><Plus className="h-4 w-4" /> Add</Button>
              </div>
            </form>
          </GlassCard>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.channelsMaster.map((ch) => (
              <GlassCard key={ch.id} className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: ch.color }} />
                  <div>
                    <p className="text-sm font-bold text-slate-900">{ch.name}</p>
                    <p className="text-[11px] text-slate-500">{ch.type}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteChannelMaster(ch.id)}
                  className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </GlassCard>
            ))}
          </div>
        </div>
      )}
    </PageShell>
  );
}

"use client";

import React, { useState } from "react";
import { ShieldCheck, Lock, Eye, Plus, Users } from "lucide-react";
import { toast } from "sonner";
import { useThrive } from "@/lib/data/store";
import { SEGMENT_META, cn } from "@/lib/utils";
import { GlassModal, PageShell } from "@/components/motion/primitives";
import {
  Avatar,
  Badge,
  Button,
  Field,
  GlassCard,
  Input,
  SectionHeader,
  Select,
} from "@/components/ui/glass";

export default function TeamPage() {
  const {
    data,
    isAdmin,
    activeUser,
    setActiveUser,
    toggleMemberFinancialAccess,
    updateMemberRole,
    addTeamMember,
  } = useThrive();

  const [inviteOpen, setInviteOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("Marketing Executive");
  const [role, setRole] = useState<"admin" | "member">("member");
  const [canFin, setCanFin] = useState(false);

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    const parts = name.trim().split(" ");
    const initials = (parts[0][0] + (parts[1]?.[0] ?? parts[0][1] ?? "")).toUpperCase();
    const palette = ["#174C3C", "#268C83", "#2B7A78", "#D5A642", "#D97745", "#B85C5C"];
    addTeamMember({
      name: name.trim(),
      email: email.trim(),
      title: title.trim(),
      role,
      avatarInitials: initials,
      avatarColor: palette[data.team.length % palette.length],
      segments: ["colleges", "marketing"],
      canViewFinancials: role === "admin" ? true : canFin,
      active: true,
    });
    setName("");
    setEmail("");
    setInviteOpen(false);
    toast.success("Team member added (live Supabase invites in Phase 4)");
  };

  return (
    <PageShell>
      <SectionHeader
        title="Team & Access"
        actions={
          <Button size="sm" disabled={!isAdmin} onClick={() => setInviteOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Member
          </Button>
        }
      />

      {!isAdmin && (
        <GlassCard className="flex items-center gap-3 border-amber-200/80 bg-amber-500/10 py-3.5">
          <Lock className="h-4 w-4 text-amber-700" />
          <p className="text-xs font-semibold text-amber-900">
            You are previewing as <strong>{activeUser.name}</strong> (Member). Switch back to an <strong>Admin</strong> account in the topbar to edit roles and financial visibility.
          </p>
        </GlassCard>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data.team.map((m) => {
          const openTasks = data.tasks.filter(
            (t) => t.assigneeId === m.id && t.status !== "done"
          ).length;
          const isCurrent = m.id === activeUser.id;
          return (
            <GlassCard
              key={m.id}
              className={cn(
                "flex h-full flex-col gap-4",
                isCurrent && "ring-2 ring-[#174C3C]/30"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar initials={m.avatarInitials} color={m.avatarColor} size="lg" />
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{m.name}</h3>
                    <p className="text-xs text-slate-500">{m.title}</p>
                    <p className="text-[11px] text-slate-400">{m.email}</p>
                  </div>
                </div>
                <Badge
                  className={
                    m.role === "admin"
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-900/8 text-slate-700"
                  }
                >
                  {m.role === "admin" && <ShieldCheck className="h-3 w-3" />}
                  {m.role}
                </Badge>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {m.segments.map((s) => (
                  <Badge key={s} className={cn(SEGMENT_META[s].badgeBg, SEGMENT_META[s].badgeText)}>
                    {SEGMENT_META[s].short}
                  </Badge>
                ))}
              </div>

              {/* Financial visibility toggle — Admin & Specified Members! */}
              <div className="mt-auto space-y-3.5">
              <div className="glass-subtle flex items-center justify-between gap-3 rounded-xl p-3">
                <div className="flex items-center gap-2 text-xs">
                  {m.role === "admin" || m.canViewFinancials ? (
                    <Eye className="h-4 w-4 shrink-0 text-[#174C3C]" />
                  ) : (
                    <Lock className="h-4 w-4 shrink-0 text-[#93A098]" />
                  )}
                  <div>
                    <p className="font-semibold text-[#1E2C27]">Financial Visibility</p>
                    <p className="text-[11px] text-[#75847B]">
                      {m.role === "admin"
                        ? "Always on for Admins"
                        : m.canViewFinancials
                        ? "Specified member — Allowed"
                        : "Hidden (Payments/Profit locked)"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!isAdmin || m.role === "admin"}
                  onClick={() => {
                    toggleMemberFinancialAccess(m.id);
                    toast.success(
                      `${m.name}: Financials ${m.canViewFinancials ? "hidden" : "granted"}`
                    );
                  }}
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-55",
                    m.role === "admin" || m.canViewFinancials
                      ? "cursor-pointer bg-[#174C3C]"
                      : "cursor-pointer bg-[#CFCBBD]"
                  )}
                  aria-label="Toggle financial visibility"
                >
                  <span
                    className={cn(
                      "pointer-events-none absolute left-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-transform duration-200",
                      m.role === "admin" || m.canViewFinancials
                        ? "translate-x-5"
                        : "translate-x-0"
                    )}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[#E8E5DA] pt-3 text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#55665D]">
                  <Users className="h-3.5 w-3.5 text-[#174C3C]" />
                  <span className="tabular font-semibold text-[#1E2C27]">{openTasks}</span>{" "}
                  {openTasks === 1 ? "open task" : "open tasks"}
                </span>
                <div className="flex items-center gap-1.5">
                  {isAdmin && (
                    <Select
                      className="w-24 py-1 text-[11px]"
                      value={m.role}
                      onChange={(e) => updateMemberRole(m.id, e.target.value as "admin" | "member")}
                    >
                      <option value="admin">Admin</option>
                      <option value="member">Member</option>
                    </Select>
                  )}
                  <Button
                    size="xs"
                    variant={isCurrent ? "primary" : "secondary"}
                    onClick={() => {
                      setActiveUser(m.id);
                      toast.info(`Previewing workspace as ${m.name}`);
                    }}
                  >
                    {isCurrent ? "Active" : "Preview"}
                  </Button>
                </div>
              </div>
              </div>
            </GlassCard>
          );
        })}
      </div>

      <GlassModal open={inviteOpen} onClose={() => setInviteOpen(false)} title="Add Team Member">
        <form onSubmit={handleInvite} className="space-y-3.5">
          <Field label="Full Name">
            <Input value={name} onChange={(e) => setName(e.target.value)} required />
          </Field>
          <Field label="Email">
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Job Title">
              <Input value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
            <Field label="Role">
              <Select value={role} onChange={(e) => setRole(e.target.value as "admin" | "member")}>
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </Select>
            </Field>
          </div>
          {role === "member" && (
            <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-900">
              <input
                type="checkbox"
                checked={canFin}
                onChange={(e) => setCanFin(e.target.checked)}
                className="h-4 w-4 accent-emerald-600"
              />
              Allow this specified member to view Payments, Expenses &amp; Total Profit
            </label>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button type="submit">Add Member</Button>
          </div>
        </form>
      </GlassModal>
    </PageShell>
  );
}

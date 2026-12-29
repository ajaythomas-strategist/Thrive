"use client";

import React, { useState } from "react";
import { ShieldCheck, Lock, Eye, Plus, Users, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ALL_SEGMENTS, useThrive } from "@/lib/data/store";
import type { SegmentKey } from "@/types/domain";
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
    deleteTeamMember,
  } = useThrive();

  const [inviteOpen, setInviteOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [title, setTitle] = useState("Marketing Executive");
  const [role, setRole] = useState<"admin" | "member">("member");
  const [segments, setSegments] = useState<SegmentKey[]>(["colleges", "marketing"]);
  const [canFin, setCanFin] = useState(false);

  const toggleSeg = (seg: SegmentKey) => {
    setSegments((prev) =>
      prev.includes(seg) ? prev.filter((s) => s !== seg) : [...prev, seg]
    );
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    const parts = name.trim().split(" ");
    const initials = (parts[0][0] + (parts[1]?.[0] ?? parts[0][1] ?? "")).toUpperCase();
    const palette = ["#174C3C", "#268C83", "#2B7A78", "#D5A642", "#D97745", "#B85C5C"];
    const isAdminRole = role === "admin";
    addTeamMember({
      name: name.trim(),
      email: email.trim(),
      title: title.trim(),
      role,
      avatarInitials: initials,
      avatarColor: palette[data.team.length % palette.length],
      segments: isAdminRole ? [...ALL_SEGMENTS] : segments.length > 0 ? segments : ["work"],
      canViewFinancials: isAdminRole ? true : canFin,
      active: true,
    });
    setName("");
    setEmail("");
    setSegments(["colleges", "marketing"]);
    setCanFin(false);
    setInviteOpen(false);
    toast.success("Team member added");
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
        {data.team.length === 0 && (
          <GlassCard className="col-span-full py-12 text-center">
            <Users className="mx-auto h-7 w-7 text-[#93A098]" />
            <p className="mt-2.5 text-sm font-semibold text-[#1E2C27]">No team members yet</p>
            <p className="mt-1 text-xs text-[#75847B]">
              Sign in to sync workspace profiles or add a team member above.
            </p>
          </GlassCard>
        )}
        {data.team.map((m) => {
          const openTasks = data.tasks.filter(
            (t) => t.assigneeId === m.id && t.status !== "done"
          ).length;
          const isCurrent = m.id === activeUser.id;
          const displaySegments = m.role === "admin" ? ALL_SEGMENTS : m.segments;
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
                {displaySegments.map((s) => (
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
                      onChange={(e) => {
                        const nextRole = e.target.value as "admin" | "member";
                        updateMemberRole(m.id, nextRole);
                        toast.success(
                          nextRole === "admin"
                            ? `${m.name} now has full Admin access to all segments`
                            : `${m.name} changed to Member`
                        );
                      }}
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
                  {isAdmin && !isCurrent && (
                    <button
                      type="button"
                      onClick={() => {
                        deleteTeamMember(m.id);
                        toast.success(`Removed ${m.name}`);
                      }}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#93A098] transition-colors hover:bg-[#F8ECEC] hover:text-[#B85C5C]"
                      title={`Remove ${m.name}`}
                      aria-label={`Remove ${m.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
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
          {role === "admin" ? (
            <div className="rounded-xl bg-[#E9F3EA] p-3 text-xs font-semibold text-[#174C3C]">
              Admins automatically receive full access to all 6 segments and financials.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <span className="block text-[10.5px] font-semibold tracking-[0.055em] text-[#5C6D64] uppercase">
                  Allowed Segments
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_SEGMENTS.map((seg) => {
                    const selected = segments.includes(seg);
                    return (
                      <button
                        key={seg}
                        type="button"
                        onClick={() => toggleSeg(seg)}
                        className={cn(
                          "cursor-pointer rounded-lg border px-2.5 py-1 text-[11.5px] font-semibold transition-colors",
                          selected
                            ? "border-[#174C3C] bg-[#174C3C] text-white"
                            : "border-[#E2DDD0] bg-white text-[#5C6D64] hover:border-[#174C3C]/40"
                        )}
                      >
                        {SEGMENT_META[seg].short}
                      </button>
                    );
                  })}
                </div>
              </div>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-900">
                <input
                  type="checkbox"
                  checked={canFin}
                  onChange={(e) => setCanFin(e.target.checked)}
                  className="h-4 w-4 accent-emerald-600"
                />
                Allow this specified member to view Payments, Expenses &amp; Total Profit
              </label>
            </div>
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

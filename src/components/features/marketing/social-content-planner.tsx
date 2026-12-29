"use client";

import React, { useMemo, useState } from "react";
import {
  KanbanSquare,
  Calendar,
  List,
  Plus,
  Copy,
  CalendarPlus,
  Trash2,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import { useThrive } from "@/lib/data/store";
import type {
  ContentStage,
  SocialContentItem,
  SocialFormat,
  SocialPlatform,
} from "@/types/domain";
import { SEGMENT_META, formatShortDate, todayISO, cn } from "@/lib/utils";
import { GlassModal, SlideDrawer } from "@/components/motion/primitives";
import {
  Avatar,
  Badge,
  Button,
  Field,
  GlassCard,
  Input,
  Select,
  Textarea,
} from "@/components/ui/glass";

const STAGES: { key: ContentStage; label: string; color: string }[] = [
  { key: "idea", label: "Idea", color: "bg-slate-400" },
  { key: "scripting", label: "Scripting", color: "bg-sky-500" },
  { key: "design", label: "Design / Edit", color: "bg-violet-500" },
  { key: "review", label: "Review", color: "bg-amber-500" },
  { key: "scheduled", label: "Scheduled", color: "bg-indigo-600" },
  { key: "published", label: "Published", color: "bg-emerald-500" },
];

const PLATFORM_STYLE: Record<SocialPlatform, { bg: string; text: string; hex: string }> = {
  Instagram: { bg: "bg-[#FBF0DF]", text: "text-[#9A4A22]", hex: "#D97745" },
  LinkedIn: { bg: "bg-[#E6F2F0]", text: "text-[#1D6D66]", hex: "#268C83" },
  YouTube: { bg: "bg-[#F8ECEC]", text: "text-[#944444]", hex: "#B85C5C" },
  Facebook: { bg: "bg-[#E9F3EA]", text: "text-[#174C3C]", hex: "#174C3C" },
  X: { bg: "bg-[#F0EDE4]", text: "text-[#1E2C27]", hex: "#1E2C27" },
  WhatsApp: { bg: "bg-[#FBF4E2]", text: "text-[#7A5915]", hex: "#D5A642" },
};

const PLATFORMS: SocialPlatform[] = [
  "Instagram",
  "LinkedIn",
  "YouTube",
  "Facebook",
  "X",
  "WhatsApp",
];

const FORMATS: SocialFormat[] = [
  "Reel",
  "Carousel",
  "Static Post",
  "Short / Video",
  "Story",
  "Article",
];

function getCalendarCells(year: number, monthIdx: number) {
  const first = new Date(year, monthIdx, 1);
  const offset = (first.getDay() + 6) % 7;
  const start = new Date(year, monthIdx, 1 - offset);
  return Array.from({ length: 35 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return { iso, day: d.getDate(), inMonth: d.getMonth() === monthIdx };
  });
}

export function SocialContentPlanner({
  segmentFilter,
}: {
  segmentFilter: "all" | "colleges" | "courses" | "projects" | "corporate";
}) {
  const {
    data,
    activeUser,
    addSocialContent,
    updateSocialContent,
    moveSocialContentStage,
    deleteSocialContent,
    addCalendarEvent,
  } = useThrive();

  const [view, setView] = useState<"board" | "calendar" | "list">("board");
  const [platformFilter, setPlatformFilter] = useState<SocialPlatform | "all">("all");
  const [dragId, setDragId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  // Create form
  const [title, setTitle] = useState("");
  const [platform, setPlatform] = useState<SocialPlatform>("Instagram");
  const [format, setFormat] = useState<SocialFormat>("Reel");
  const [segment, setSegment] = useState<SocialContentItem["segment"]>("courses");
  const [scheduledDate, setScheduledDate] = useState("2027-01-02");
  const [scheduledTime, setScheduledTime] = useState("18:30");
  const [hook, setHook] = useState("");
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState("#DataAnalytics #PowerBI #ThriveAnalytics");
  const [cta, setCta] = useState("");

  const items = useMemo(
    () =>
      data.socialContent.filter((s) => {
        if (segmentFilter !== "all" && s.segment !== segmentFilter) return false;
        if (platformFilter !== "all" && s.platform !== platformFilter) return false;
        return true;
      }),
    [data.socialContent, segmentFilter, platformFilter]
  );

  const selected = data.socialContent.find((s) => s.id === selectedId);
  const janCells = useMemo(() => getCalendarCells(2027, 0), []);
  const decCells = useMemo(() => getCalendarCells(2026, 11), []);
  const [calMonth, setCalMonth] = useState<"dec" | "jan">("dec");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addSocialContent({
      title: title.trim(),
      platform,
      format,
      segment,
      stage: "idea",
      scheduledDate,
      scheduledTime,
      assigneeId: activeUser.id,
      hook: hook.trim(),
      caption: caption.trim(),
      hashtags: hashtags.trim(),
      cta: cta.trim(),
    });
    setTitle("");
    setHook("");
    setCaption("");
    setCta("");
    setCreateOpen(false);
    toast.success("Content idea added to Social Planner");
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <GlassCard className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="glass-subtle inline-flex rounded-xl p-1">
            {(
              [
                { k: "board", label: "Pipeline", icon: <KanbanSquare className="h-3.5 w-3.5" /> },
                { k: "calendar", label: "Calendar", icon: <Calendar className="h-3.5 w-3.5" /> },
                { k: "list", label: "List", icon: <List className="h-3.5 w-3.5" /> },
              ] as const
            ).map((v) => (
              <button
                key={v.k}
                type="button"
                onClick={() => setView(v.k)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all",
                  view === v.k
                    ? "bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                {v.icon}
                {v.label}
              </button>
            ))}
          </div>

          <Select
            className="w-auto min-w-[140px] py-1.5 text-xs font-semibold"
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value as SocialPlatform | "all")}
          >
            <option value="all">All Platforms</option>
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </Select>
        </div>

        <Button
          variant="gradient"
          gradientClass="from-rose-600 to-pink-600"
          size="sm"
          onClick={() => setCreateOpen(true)}
        >
          <Plus className="h-4 w-4" />
          New Social Post
        </Button>
      </GlassCard>

      {/* BOARD VIEW */}
      {view === "board" && (
        <div className="flex gap-3.5 overflow-x-auto pb-4">
          {STAGES.map((st) => {
            const stageItems = items.filter((i) => i.stage === st.key);
            return (
              <div
                key={st.key}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragId) {
                    moveSocialContentStage(dragId, st.key);
                    toast.success(`Moved to ${st.label}`);
                    setDragId(null);
                  }
                }}
                className="glass-subtle min-h-[300px] w-[256px] shrink-0 rounded-2xl p-3"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-1.5">
                    <span className={cn("h-2.5 w-2.5 rounded-full", st.color)} />
                    <span className="text-[11px] font-semibold tracking-wide text-slate-800 uppercase">
                      {st.label}
                    </span>
                  </div>
                  <span className="tabular rounded-full bg-white/80 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                    {stageItems.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {stageItems.map((item) => {
                    const pStyle = PLATFORM_STYLE[item.platform];
                    const seg = SEGMENT_META[item.segment];
                    const owner = data.team.find((m) => m.id === item.assigneeId);
                    return (
                      <div
                        key={item.id}
                        draggable
                        onDragStart={() => setDragId(item.id)}
                        onClick={() => setSelectedId(item.id)}
                        className="cursor-pointer rounded-2xl border border-white/95 bg-white/85 p-3 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <div className="flex flex-wrap items-center gap-1">
                          <Badge className={cn(pStyle.bg, pStyle.text)}>
                            {item.platform}
                          </Badge>
                          <Badge className="bg-slate-900/6 text-slate-600">{item.format}</Badge>
                        </div>
                        <p className="mt-2 text-xs font-bold leading-snug text-slate-900">
                          {item.title}
                        </p>
                        {item.hook && (
                          <p className="mt-1 line-clamp-2 text-[11px] italic text-slate-500">
                            &ldquo;{item.hook}&rdquo;
                          </p>
                        )}
                        <div className="mt-3 flex items-center justify-between text-[10px] text-slate-500">
                          <Badge className={cn(seg.badgeBg, seg.badgeText)}>{seg.short}</Badge>
                          <div className="flex items-center gap-1.5">
                            <span className="tabular font-semibold">
                              {formatShortDate(item.scheduledDate)}
                            </span>
                            {owner && (
                              <Avatar
                                initials={owner.avatarInitials}
                                color={owner.avatarColor}
                                size="xs"
                              />
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CALENDAR VIEW */}
      {view === "calendar" && (
        <GlassCard className="p-4">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">
              {calMonth === "dec" ? "December 2026" : "January 2027"} Content Calendar
            </h3>
            <div className="glass-subtle inline-flex rounded-xl p-1">
              <button
                type="button"
                onClick={() => setCalMonth("dec")}
                className={cn(
                  "cursor-pointer rounded-lg px-3 py-1 text-xs font-bold",
                  calMonth === "dec" ? "bg-rose-600 text-white" : "text-slate-600"
                )}
              >
                Dec 2026
              </button>
              <button
                type="button"
                onClick={() => setCalMonth("jan")}
                className={cn(
                  "cursor-pointer rounded-lg px-3 py-1 text-xs font-bold",
                  calMonth === "jan" ? "bg-rose-600 text-white" : "text-slate-600"
                )}
              >
                Jan 2027
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 pb-2 text-center text-[11px] font-bold text-slate-500 uppercase">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {(calMonth === "dec" ? decCells : janCells).map((cell) => {
              const dayPosts = items.filter((p) => p.scheduledDate === cell.iso);
              const isToday = cell.iso === todayISO();
              return (
                <div
                  key={cell.iso}
                  onClick={() => {
                    setScheduledDate(cell.iso);
                    setCreateOpen(true);
                  }}
                  className={cn(
                    "min-h-[104px] cursor-pointer rounded-2xl border p-2 transition-colors hover:bg-white",
                    cell.inMonth
                      ? "border-white/90 bg-white/60"
                      : "border-transparent bg-slate-900/[0.02] opacity-50",
                    isToday && "ring-2 ring-rose-500"
                  )}
                >
                  <span
                    className={cn(
                      "tabular inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold",
                      isToday ? "bg-rose-600 text-white" : "text-slate-700"
                    )}
                  >
                    {cell.day}
                  </span>
                  <div className="mt-1 space-y-1">
                    {dayPosts.map((p) => {
                      const ps = PLATFORM_STYLE[p.platform];
                      return (
                        <div
                          key={p.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedId(p.id);
                          }}
                          style={{ backgroundColor: `${ps.hex}18`, color: ps.hex }}
                          className="truncate rounded-md px-1.5 py-0.5 text-[10px] font-bold"
                        >
                          {p.platform.slice(0, 2)} • {p.title}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      )}

      {/* LIST VIEW */}
      {view === "list" && (
        <GlassCard className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-slate-900/8 bg-slate-50/70 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3.5">Post Title</th>
                  <th className="px-3 py-3.5">Platform / Format</th>
                  <th className="px-3 py-3.5">Segment</th>
                  <th className="px-3 py-3.5">Schedule</th>
                  <th className="px-3 py-3.5">Stage</th>
                  <th className="px-4 py-3.5">Owner</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/6">
                {items.map((item) => {
                  const ps = PLATFORM_STYLE[item.platform];
                  const seg = SEGMENT_META[item.segment];
                  const owner = data.team.find((m) => m.id === item.assigneeId);
                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedId(item.id)}
                      className="cursor-pointer hover:bg-white/70"
                    >
                      <td className="px-5 py-3.5 font-bold text-slate-900">{item.title}</td>
                      <td className="px-3 py-3.5">
                        <Badge className={cn(ps.bg, ps.text)}>
                          {item.platform} • {item.format}
                        </Badge>
                      </td>
                      <td className="px-3 py-3.5">
                        <Badge className={cn(seg.badgeBg, seg.badgeText)}>{seg.short}</Badge>
                      </td>
                      <td className="tabular px-3 py-3.5 text-xs font-semibold text-slate-600">
                        {formatShortDate(item.scheduledDate)} • {item.scheduledTime}
                      </td>
                      <td className="px-3 py-3.5" onClick={(e) => e.stopPropagation()}>
                        <Select
                          className="w-32 py-1 text-xs font-semibold"
                          value={item.stage}
                          onChange={(e) =>
                            moveSocialContentStage(item.id, e.target.value as ContentStage)
                          }
                        >
                          {STAGES.map((st) => (
                            <option key={st.key} value={st.key}>{st.label}</option>
                          ))}
                        </Select>
                      </td>
                      <td className="px-4 py-3.5">
                        {owner && (
                          <Avatar
                            initials={owner.avatarInitials}
                            color={owner.avatarColor}
                            size="xs"
                            title={owner.name}
                          />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {/* CONTENT STUDIO DRAWER */}
      <SlideDrawer
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected?.title ?? ""}
        subtitle={
          selected ? `${selected.platform} ${selected.format} • ${selected.scheduledDate} ${selected.scheduledTime}` : ""
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Workflow Stage">
                <Select
                  value={selected.stage}
                  onChange={(e) =>
                    updateSocialContent(selected.id, {
                      stage: e.target.value as ContentStage,
                    })
                  }
                >
                  {STAGES.map((st) => (
                    <option key={st.key} value={st.key}>{st.label}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Scheduled Date">
                <Input
                  type="date"
                  value={selected.scheduledDate}
                  onChange={(e) =>
                    updateSocialContent(selected.id, { scheduledDate: e.target.value })
                  }
                />
              </Field>
            </div>

            <Field label="Hook (Opening 3 Seconds / Line)">
              <Input
                value={selected.hook}
                onChange={(e) => updateSocialContent(selected.id, { hook: e.target.value })}
              />
            </Field>

            <Field label="Caption / Script">
              <Textarea
                rows={4}
                value={selected.caption}
                onChange={(e) => updateSocialContent(selected.id, { caption: e.target.value })}
              />
            </Field>

            <Field label="Hashtags">
              <Input
                value={selected.hashtags}
                onChange={(e) => updateSocialContent(selected.id, { hashtags: e.target.value })}
              />
            </Field>

            <Field label="Call to Action (CTA)">
              <Input
                value={selected.cta}
                onChange={(e) => updateSocialContent(selected.id, { cta: e.target.value })}
              />
            </Field>

            <Field label="Creative / Drive Asset URL">
              <div className="flex gap-2">
                <Input
                  value={selected.assetUrl ?? ""}
                  placeholder="https://drive.google.com/..."
                  onChange={(e) => updateSocialContent(selected.id, { assetUrl: e.target.value })}
                />
                {selected.assetUrl && (
                  <a
                    href={selected.assetUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="glass-pill inline-flex items-center rounded-xl px-3 text-slate-700 hover:bg-white"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
            </Field>

            <div className="flex flex-wrap gap-2 pt-2">
              <Button
                variant="gradient"
                gradientClass="from-rose-600 to-pink-600"
                size="sm"
                onClick={() => {
                  const full = `${selected.hook}\n\n${selected.caption}\n\n${selected.cta}\n\n${selected.hashtags}`.trim();
                  navigator.clipboard?.writeText(full);
                  toast.success("Copied Hook + Caption + CTA + Hashtags!");
                }}
              >
                <Copy className="h-4 w-4" />
                Copy Caption
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  addCalendarEvent({
                    title: `Shoot/Publish: ${selected.title} (${selected.platform})`,
                    type: "content",
                    segment: "marketing",
                    date: selected.scheduledDate,
                    startHour: 15,
                    durationHours: 1,
                    assigneeId: selected.assigneeId,
                    description: selected.hook,
                  });
                  toast.success(`Blocked on Calendar for ${formatShortDate(selected.scheduledDate)}`);
                }}
              >
                <CalendarPlus className="h-4 w-4 text-rose-600" />
                Block on Calendar
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  deleteSocialContent(selected.id);
                  setSelectedId(null);
                  toast.info("Deleted post");
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </SlideDrawer>

      {/* CREATE MODAL */}
      <GlassModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New Social Post"
      >
        <form onSubmit={handleCreate} className="space-y-3.5">
          <Field label="Title / Topic">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g., 5 Power Query Tricks to Automate Reports"
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Platform">
              <Select value={platform} onChange={(e) => setPlatform(e.target.value as SocialPlatform)}>
                {PLATFORMS.map((p) => <option key={p} value={p}>{p}</option>)}
              </Select>
            </Field>
            <Field label="Format">
              <Select value={format} onChange={(e) => setFormat(e.target.value as SocialFormat)}>
                {FORMATS.map((f) => <option key={f} value={f}>{f}</option>)}
              </Select>
            </Field>
            <Field label="Segment">
              <Select value={segment} onChange={(e) => setSegment(e.target.value as SocialContentItem["segment"])}>
                <option value="courses">Online &amp; Office</option>
                <option value="colleges">Colleges</option>
                <option value="projects">Client Projects</option>
                <option value="corporate">Corporate</option>
              </Select>
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Scheduled Date">
              <Input type="date" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} />
            </Field>
            <Field label="Post Time">
              <Input type="time" value={scheduledTime} onChange={(e) => setScheduledTime(e.target.value)} />
            </Field>
          </div>
          <Field label="Hook">
            <Input value={hook} onChange={(e) => setHook(e.target.value)} placeholder="Attention-grabbing first line..." />
          </Field>
          <Field label="Caption / Outline">
            <Textarea rows={3} value={caption} onChange={(e) => setCaption(e.target.value)} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="CTA">
              <Input value={cta} onChange={(e) => setCta(e.target.value)} placeholder="Comment 'DEMO' for syllabus" />
            </Field>
            <Field label="Hashtags">
              <Input value={hashtags} onChange={(e) => setHashtags(e.target.value)} />
            </Field>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button type="submit" variant="gradient" gradientClass="from-rose-600 to-pink-600">Add Post</Button>
          </div>
        </form>
      </GlassModal>
    </div>
  );
}

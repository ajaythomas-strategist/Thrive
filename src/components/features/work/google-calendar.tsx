"use client";

import React, { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  MapPin,
  CheckCircle2,
  Trash2,
  Share2,
} from "lucide-react";
import { toast } from "sonner";
import { useThrive } from "@/lib/data/store";
import type {
  CalendarEvent,
  CalendarEventType,
  SegmentKey,
} from "@/types/domain";
import {
  SEGMENT_META,
  formatHour,
  formatShortDate,
  todayISO,
  cn,
} from "@/lib/utils";
import { GlassModal } from "@/components/motion/primitives";
import {
  Badge,
  Button,
  Field,
  GlassCard,
  Input,
  Select,
  Textarea,
} from "@/components/ui/glass";

const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19]; // 8 AM to 8 PM
const HOUR_HEIGHT = 58; // px per hour
const ALL_SEGMENTS: SegmentKey[] = [
  "work",
  "colleges",
  "courses",
  "projects",
  "corporate",
  "marketing",
];

function parseISO(dateStr: string): Date {
  return new Date(dateStr + "T00:00:00");
}

function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function addDays(dateStr: string, days: number): string {
  const d = parseISO(dateStr);
  d.setDate(d.getDate() + days);
  return toISO(d);
}

function startOfWeek(dateStr: string): string {
  const d = parseISO(dateStr);
  const diff = (d.getDay() + 6) % 7; // Monday start
  d.setDate(d.getDate() - diff);
  return toISO(d);
}

function getMonthGrid(dateStr: string): { iso: string; inMonth: boolean }[] {
  const d = parseISO(dateStr);
  const year = d.getFullYear();
  const month = d.getMonth();
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() + 6) % 7; // Mon = 0
  const start = new Date(year, month, 1 - startOffset);
  const cells: { iso: string; inMonth: boolean }[] = [];
  for (let i = 0; i < 35; i++) {
    const cur = new Date(start);
    cur.setDate(start.getDate() + i);
    cells.push({ iso: toISO(cur), inMonth: cur.getMonth() === month });
  }
  return cells;
}

export function GoogleStyleCalendar() {
  const {
    data,
    activeUser,
    addCalendarEvent,
    updateCalendarEvent,
    deleteCalendarEvent,
  } = useThrive();

  const [view, setView] = useState<"week" | "day" | "month">("week");
  const [anchorDate, setAnchorDate] = useState(todayISO());
  const [enabledSegments, setEnabledSegments] = useState<SegmentKey[]>(ALL_SEGMENTS);
  const [showSocialOverlay, setShowSocialOverlay] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CalendarEvent | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formType, setFormType] = useState<CalendarEventType>("event");
  const [formSegment, setFormSegment] = useState<SegmentKey>("work");
  const [formDate, setFormDate] = useState(todayISO());
  const [formStart, setFormStart] = useState("10");
  const [formDuration, setFormDuration] = useState("1");
  const [formAssignee, setFormAssignee] = useState(activeUser.id);
  const [formLocation, setFormLocation] = useState("");
  const [formDesc, setFormDesc] = useState("");

  const openCreate = (date = anchorDate, hour = 10) => {
    setEditing(null);
    setFormTitle("");
    setFormType("event");
    setFormSegment("work");
    setFormDate(date);
    setFormStart(String(hour));
    setFormDuration("1");
    setFormAssignee(activeUser.id);
    setFormLocation("");
    setFormDesc("");
    setModalOpen(true);
  };

  const openEdit = (ev: CalendarEvent) => {
    setEditing(ev);
    setFormTitle(ev.title);
    setFormType(ev.type);
    setFormSegment(ev.segment);
    setFormDate(ev.date);
    setFormStart(String(ev.startHour));
    setFormDuration(String(ev.durationHours));
    setFormAssignee(ev.assigneeId);
    setFormLocation(ev.location ?? "");
    setFormDesc(ev.description ?? "");
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    const payload = {
      title: formTitle.trim(),
      type: formType,
      segment: formSegment,
      date: formDate,
      startHour: Number(formStart),
      durationHours: Number(formDuration),
      assigneeId: formAssignee,
      location: formLocation.trim() || undefined,
      description: formDesc.trim() || undefined,
    };
    if (editing) {
      updateCalendarEvent(editing.id, payload);
      toast.success("Time block updated");
    } else {
      addCalendarEvent({ ...payload, completed: false });
      toast.success(`Blocked on ${formatShortDate(formDate)} at ${formatHour(Number(formStart))}`);
    }
    setModalOpen(false);
  };

  const toggleSegment = (seg: SegmentKey) => {
    setEnabledSegments((prev) =>
      prev.includes(seg) ? prev.filter((s) => s !== seg) : [...prev, seg]
    );
  };

  const visibleEvents = useMemo(
    () => data.calendarEvents.filter((e) => enabledSegments.includes(e.segment)),
    [data.calendarEvents, enabledSegments]
  );

  const weekDays = useMemo(() => {
    const start = startOfWeek(anchorDate);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [anchorDate]);

  const monthCells = useMemo(() => getMonthGrid(anchorDate), [anchorDate]);

  const navigate = (dir: -1 | 1) => {
    if (view === "day") setAnchorDate(addDays(anchorDate, dir));
    else if (view === "week") setAnchorDate(addDays(anchorDate, dir * 7));
    else {
      const d = parseISO(anchorDate);
      d.setMonth(d.getMonth() + dir);
      setAnchorDate(toISO(d));
    }
  };

  const headerTitle = useMemo(() => {
    const d = parseISO(anchorDate);
    if (view === "day") {
      return d.toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    }
    if (view === "week") {
      return `${formatShortDate(weekDays[0])} – ${formatShortDate(weekDays[6])}`;
    }
    return d.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  }, [anchorDate, view, weekDays]);

  const renderTimeGrid = (days: string[]) => (
    <div className="overflow-x-auto">
      <div className={cn("min-w-[680px]", days.length === 1 && "min-w-0")}>
        {/* Day Headers */}
        <div
          className="grid border-b border-slate-900/8 pb-2.5"
          style={{ gridTemplateColumns: `68px repeat(${days.length}, minmax(0, 1fr))` }}
        >
          <div className="px-2 text-[10px] font-bold tracking-wide text-slate-400 uppercase self-end">
            IST
          </div>
          {days.map((iso) => {
            const d = parseISO(iso);
            const isToday = iso === todayISO();
            return (
              <div key={iso} className="flex flex-col items-center px-1">
                <span className="text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                  {d.toLocaleDateString("en-IN", { weekday: "short" })}
                </span>
                <span
                  className={cn(
                    "tabular mt-1 flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold",
                    isToday
                      ? "bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md"
                      : "text-slate-900"
                  )}
                >
                  {d.getDate()}
                </span>
              </div>
            );
          })}
        </div>

        {/* Social Media Overlay Row */}
        {showSocialOverlay && (
          <div
            className="grid border-b border-slate-900/8 bg-rose-500/[0.03] py-1.5"
            style={{ gridTemplateColumns: `68px repeat(${days.length}, minmax(0, 1fr))` }}
          >
            <div className="flex items-center justify-end pr-2 text-[10px] font-bold text-rose-600">
              <Share2 className="mr-1 h-3 w-3" /> Posts
            </div>
            {days.map((iso) => {
              const posts = data.socialContent.filter((s) => s.scheduledDate === iso);
              return (
                <div key={iso} className="space-y-1 px-1">
                  {posts.map((p) => (
                    <div
                      key={p.id}
                      title={`${p.platform} ${p.format}: ${p.title}`}
                      className="truncate rounded-md bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-bold text-rose-800"
                    >
                      {p.platform}: {p.title}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}

        {/* Hourly Slots */}
        <div
          className="relative grid"
          style={{
            gridTemplateColumns: `68px repeat(${days.length}, minmax(0, 1fr))`,
            height: `${HOURS.length * HOUR_HEIGHT}px`,
          }}
        >
          {/* Time Labels Column */}
          <div className="relative border-r border-slate-900/6">
            {HOURS.map((h, i) => (
              <div
                key={h}
                style={{ top: `${i * HOUR_HEIGHT}px`, height: `${HOUR_HEIGHT}px` }}
                className="tabular absolute right-0 left-0 pr-2 text-right text-[11px] font-semibold text-slate-400"
              >
                <span className="-top-2 relative">{formatHour(h)}</span>
              </div>
            ))}
          </div>

          {/* Day Columns */}
          {days.map((iso) => {
            const colEvents = visibleEvents.filter((e) => e.date === iso);
            return (
              <div
                key={iso}
                className={cn(
                  "relative border-r border-slate-900/6 last:border-r-0",
                  iso === todayISO() && "bg-indigo-500/[0.025]"
                )}
              >
                {HOURS.map((h, i) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => openCreate(iso, h)}
                    style={{ top: `${i * HOUR_HEIGHT}px`, height: `${HOUR_HEIGHT}px` }}
                    className="group absolute right-0 left-0 cursor-pointer border-b border-slate-900/[0.05] text-left transition-colors hover:bg-indigo-500/[0.06]"
                    aria-label={`Add event on ${iso} at ${formatHour(h)}`}
                  >
                    <span className="ml-2 mt-1 hidden rounded bg-indigo-600/10 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 group-hover:inline-block">
                      + Block {formatHour(h)}
                    </span>
                  </button>
                ))}

                {/* Event / Time-Block Cards */}
                {colEvents.map((ev) => {
                  const seg = SEGMENT_META[ev.segment];
                  const top = (ev.startHour - HOURS[0]) * HOUR_HEIGHT + 2;
                  const height = Math.max(26, ev.durationHours * HOUR_HEIGHT - 4);
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openEdit(ev);
                      }}
                      style={{
                        top: `${top}px`,
                        height: `${height}px`,
                        borderLeftColor: seg.hex,
                        backgroundColor: `${seg.hex}18`,
                      }}
                      className={cn(
                        "absolute right-1 left-1 z-10 cursor-pointer overflow-hidden rounded-xl border border-white/80 border-l-4 px-2 py-1 text-left shadow-sm backdrop-blur-md transition-all hover:z-20 hover:scale-[1.01] hover:shadow-md",
                        ev.completed && "opacity-60"
                      )}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className="tabular truncate text-[10px] font-semibold"
                          style={{ color: seg.hex }}
                        >
                          {formatHour(ev.startHour)} • {ev.durationHours}h
                        </span>
                        {ev.completed && <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-600" />}
                      </div>
                      <p
                        className={cn(
                          "truncate text-[11px] font-bold text-slate-900 leading-tight",
                          ev.completed && "line-through"
                        )}
                      >
                        {ev.title}
                      </p>
                      {ev.location && height > 52 && (
                        <p className="mt-0.5 truncate text-[10px] text-slate-600">
                          <MapPin className="mr-0.5 inline h-2.5 w-2.5" />
                          {ev.location}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <GlassCard className="p-4 sm:p-5">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="xs"
              onClick={() => setAnchorDate(todayISO())}
            >
              Today
            </Button>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="xs" onClick={() => navigate(-1)} aria-label="Previous">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="xs" onClick={() => navigate(1)} aria-label="Next">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
            <h2 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
              {headerTitle}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="glass-subtle inline-flex rounded-xl p-1">
              {(["day", "week", "month"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setView(v)}
                  className={cn(
                    "cursor-pointer rounded-lg px-3 py-1 text-xs font-bold capitalize transition-all",
                    view === v
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  )}
                >
                  {v}
                </button>
              ))}
            </div>
            <Button size="sm" onClick={() => openCreate(anchorDate, 10)}>
              <Plus className="h-4 w-4" />
              Event / Time Block
            </Button>
          </div>
        </div>

        {/* Segment Filter Chips (Google Calendar-style calendars toggle) */}
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-900/8 pb-4">
          {ALL_SEGMENTS.map((seg) => {
            const meta = SEGMENT_META[seg];
            const active = enabledSegments.includes(seg);
            return (
              <button
                key={seg}
                type="button"
                onClick={() => toggleSegment(seg)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition-all",
                  active
                    ? "bg-white shadow-sm ring-1 ring-slate-900/10 text-slate-900"
                    : "bg-slate-900/5 text-slate-400"
                )}
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: active ? meta.hex : "#94A3B8" }}
                />
                {meta.short}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setShowSocialOverlay((v) => !v)}
            className={cn(
              "ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold transition-all",
              showSocialOverlay
                ? "bg-rose-500/15 text-rose-700"
                : "bg-slate-900/5 text-slate-500"
            )}
          >
            <Share2 className="h-3 w-3" />
            Social Posts Overlay
          </button>
        </div>

        {/* Calendar Body */}
        <div className="mt-4">
          {view === "day" && renderTimeGrid([anchorDate])}
          {view === "week" && renderTimeGrid(weekDays)}
          {view === "month" && (
            <div>
              <div className="grid grid-cols-7 gap-1 pb-2 text-center text-[11px] font-bold text-slate-500 uppercase">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                  <div key={d}>{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {monthCells.map(({ iso, inMonth }) => {
                  const d = parseISO(iso);
                  const isToday = iso === todayISO();
                  const events = visibleEvents.filter((e) => e.date === iso);
                  const posts = showSocialOverlay
                    ? data.socialContent.filter((s) => s.scheduledDate === iso)
                    : [];
                  return (
                    <div
                      key={iso}
                      onClick={() => openCreate(iso, 10)}
                      className={cn(
                        "min-h-[106px] cursor-pointer rounded-2xl border p-2 transition-all hover:bg-white/90",
                        inMonth
                          ? "border-white/90 bg-white/60"
                          : "border-transparent bg-slate-900/[0.02] opacity-55",
                        isToday && "ring-2 ring-indigo-500"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={cn(
                            "tabular flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold",
                            isToday ? "bg-indigo-600 text-white" : "text-slate-700"
                          )}
                        >
                          {d.getDate()}
                        </span>
                        {events.length + posts.length > 0 && (
                          <span className="tabular text-[10px] font-bold text-slate-400">
                            {events.length + posts.length}
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 space-y-1">
                        {events.slice(0, 2).map((ev) => {
                          const meta = SEGMENT_META[ev.segment];
                          return (
                            <div
                              key={ev.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                openEdit(ev);
                              }}
                              style={{ backgroundColor: `${meta.hex}18`, color: meta.hex }}
                              className="truncate rounded-md px-1.5 py-0.5 text-[10px] font-bold"
                            >
                              {formatHour(ev.startHour)} {ev.title}
                            </div>
                          );
                        })}
                        {posts.slice(0, 1).map((p) => (
                          <div
                            key={p.id}
                            className="truncate rounded-md bg-rose-500/12 px-1.5 py-0.5 text-[10px] font-bold text-rose-700"
                          >
                            📱 {p.platform}: {p.title}
                          </div>
                        ))}
                        {events.length > 2 && (
                          <p className="text-[10px] font-bold text-slate-500">
                            +{events.length - 2} more
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </GlassCard>

      {/* Create / Edit Modal */}
      <GlassModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Event / Time Block" : "New Event / Time Block"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Field label="Title">
            <Input
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="e.g., Call HOD CSE or Power BI Dashboard Deep Work"
              required
            />
          </Field>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Type">
              <Select
                value={formType}
                onChange={(e) => setFormType(e.target.value as CalendarEventType)}
              >
                <option value="event">Event / Meeting</option>
                <option value="task">Time-Blocked Task</option>
                <option value="follow_up">Sales / YoY Follow-Up</option>
                <option value="training">Training Session</option>
                <option value="content">Content / Marketing</option>
              </Select>
            </Field>
            <Field label="Business Segment">
              <Select
                value={formSegment}
                onChange={(e) => setFormSegment(e.target.value as SegmentKey)}
              >
                {ALL_SEGMENTS.map((s) => (
                  <option key={s} value={s}>
                    {SEGMENT_META[s].label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Date">
              <Input
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                required
              />
            </Field>
            <Field label="Start Time">
              <Select value={formStart} onChange={(e) => setFormStart(e.target.value)}>
                {[8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14, 14.5, 15, 15.5, 16, 16.5, 17, 17.5, 18, 18.5, 19].map(
                  (h) => (
                    <option key={h} value={String(h)}>
                      {formatHour(h)}
                    </option>
                  )
                )}
              </Select>
            </Field>
            <Field label="Duration">
              <Select value={formDuration} onChange={(e) => setFormDuration(e.target.value)}>
                <option value="0.5">30 mins</option>
                <option value="1">1 hour</option>
                <option value="1.5">1.5 hours</option>
                <option value="2">2 hours</option>
                <option value="2.5">2.5 hours</option>
                <option value="3">3 hours</option>
                <option value="4">4 hours</option>
              </Select>
            </Field>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Assignee">
              <Select value={formAssignee} onChange={(e) => setFormAssignee(e.target.value)}>
                {data.team.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.role})
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Location / Meet Link">
              <Input
                value={formLocation}
                onChange={(e) => setFormLocation(e.target.value)}
                placeholder="Office / Zoom / Campus Lab"
              />
            </Field>
          </div>

          <Field label="Notes">
            <Textarea
              rows={2}
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              placeholder="Agenda, prep items, contact number..."
            />
          </Field>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            {editing ? (
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    updateCalendarEvent(editing.id, { completed: !editing.completed });
                    setModalOpen(false);
                    toast.success(editing.completed ? "Marked incomplete" : "Marked completed!");
                  }}
                >
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  {editing.completed ? "Reopen" : "Complete"}
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    deleteCalendarEvent(editing.id);
                    setModalOpen(false);
                    toast.info("Deleted time block");
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <Badge className="bg-indigo-500/12 text-indigo-700">
                Google-style Time Block
              </Badge>
            )}
            <div className="flex items-center gap-2">
              <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editing ? "Save Changes" : "Save Time Block"}</Button>
            </div>
          </div>
        </form>
      </GlassModal>
    </div>
  );
}

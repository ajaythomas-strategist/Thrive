"use client";

import React, { useMemo, useState } from "react";
import {
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pencil,
  Plus,
  Table2,
  Trash2,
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
  Avatar,
  Badge,
  Button,
  Field,
  GlassCard,
  Input,
  Select,
  Textarea,
  ViewToggle,
} from "@/components/ui/glass";

const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
const HOUR_HEIGHT = 54;

function parseISO(dateStr: string): Date {
  return new Date(dateStr + "T00:00:00");
}

function toISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function shiftISO(dateStr: string, days: number): string {
  const d = parseISO(dateStr);
  d.setDate(d.getDate() + days);
  return toISO(d);
}

function shiftMonthISO(dateStr: string, months: number): string {
  const d = parseISO(dateStr);
  d.setMonth(d.getMonth() + months);
  return toISO(d);
}

function getMonthGrid(dateStr: string): { iso: string; day: number; inMonth: boolean }[] {
  const d = parseISO(dateStr);
  const year = d.getFullYear();
  const month = d.getMonth();
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const start = new Date(year, month, 1 - offset);
  return Array.from({ length: 35 }, (_, i) => {
    const cur = new Date(start);
    cur.setDate(start.getDate() + i);
    return { iso: toISO(cur), day: cur.getDate(), inMonth: cur.getMonth() === month };
  });
}

function startOfWeek(dateStr: string): string {
  const d = parseISO(dateStr);
  const diff = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - diff);
  return toISO(d);
}

const EVENT_TYPE_META: Record<
  CalendarEventType,
  { label: string; badge: string }
> = {
  event: { label: "Event / Meeting", badge: "bg-[#E6F2F0] text-[#1D6D66]" },
  task: { label: "Task Block", badge: "bg-[#E9F3EA] text-[#174C3C]" },
  follow_up: { label: "Follow-Up", badge: "bg-[#FBF0DF] text-[#9A4A22]" },
  training: { label: "Training", badge: "bg-[#FBF4E2] text-[#7A5915]" },
  content: { label: "Content", badge: "bg-[#F8ECEC] text-[#944444]" },
};

const START_HOURS = [
  8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14, 14.5, 15, 15.5,
  16, 16.5, 17, 17.5, 18, 18.5, 19,
];

export function SegmentDailyPlanner({
  segment,
  title,
  accentGradient,
}: {
  segment: SegmentKey;
  title?: string;
  accentGradient?: string;
}) {
  const {
    data,
    activeUser,
    addCalendarEvent,
    updateCalendarEvent,
    deleteCalendarEvent,
  } = useThrive();

  const [view, setView] = useState<"table" | "calendar">("table");
  const [scope, setScope] = useState<"day" | "week" | "month">("day");
  const [selectedDate, setSelectedDate] = useState(todayISO());

  // Add / Edit Time-Block Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CalendarEvent | null>(null);
  const [fTitle, setFTitle] = useState("");
  const [fType, setFType] = useState<CalendarEventType>("follow_up");
  const [fDate, setFDate] = useState(todayISO());
  const [fStart, setFStart] = useState("10");
  const [fDuration, setFDuration] = useState("1");
  const [fAssignee, setFAssignee] = useState(activeUser.id);
  const [fLocation, setFLocation] = useState("");
  const [fDesc, setFDesc] = useState("");

  const meta = SEGMENT_META[segment];
  const gradient = accentGradient ?? meta.gradient;

  const weekDays = useMemo(() => {
    const start = startOfWeek(selectedDate);
    return Array.from({ length: 7 }, (_, i) => shiftISO(start, i));
  }, [selectedDate]);

  const monthCells = useMemo(() => getMonthGrid(selectedDate), [selectedDate]);
  const monthPrefix = selectedDate.slice(0, 7); // YYYY-MM

  const segmentEvents = useMemo(
    () =>
      data.calendarEvents
        .filter((e) => e.segment === segment)
        .sort((a, b) =>
          a.date === b.date
            ? a.startHour - b.startHour
            : a.date.localeCompare(b.date)
        ),
    [data.calendarEvents, segment]
  );

  const tableRows = useMemo(() => {
    if (scope === "day") {
      return segmentEvents.filter((e) => e.date === selectedDate);
    }
    if (scope === "week") {
      const daySet = new Set(weekDays);
      return segmentEvents.filter((e) => daySet.has(e.date));
    }
    return segmentEvents.filter((e) => e.date.startsWith(monthPrefix));
  }, [segmentEvents, scope, selectedDate, weekDays, monthPrefix]);

  const stepDate = (dir: -1 | 1) => {
    if (scope === "month") setSelectedDate(shiftMonthISO(selectedDate, dir));
    else if (scope === "week") setSelectedDate(shiftISO(selectedDate, dir * 7));
    else setSelectedDate(shiftISO(selectedDate, dir));
  };

  const rangeLabel = useMemo(() => {
    if (scope === "month") {
      return parseISO(selectedDate).toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      });
    }
    if (scope === "week") {
      return `${formatShortDate(weekDays[0])} – ${formatShortDate(weekDays[6])}`;
    }
    return selectedDate === todayISO()
      ? `Today • ${formatShortDate(selectedDate)}`
      : formatShortDate(selectedDate);
  }, [scope, selectedDate, weekDays]);

  const segmentTasks = useMemo(
    () => data.tasks.filter((t) => t.segment === segment && t.status !== "done"),
    [data.tasks, segment]
  );

  const totalHours = tableRows.reduce((s, b) => s + b.durationHours, 0);
  const completedCount = tableRows.filter((b) => b.completed).length;

  const openCreate = (date = selectedDate, hour = 10, prefillTitle = "", type: CalendarEventType = "follow_up") => {
    setEditing(null);
    setFTitle(prefillTitle);
    setFType(type);
    setFDate(date);
    setFStart(String(hour));
    setFDuration("1");
    setFAssignee(activeUser.id);
    setFLocation("");
    setFDesc("");
    setModalOpen(true);
  };

  const openEdit = (ev: CalendarEvent) => {
    setEditing(ev);
    setFTitle(ev.title);
    setFType(ev.type);
    setFDate(ev.date);
    setFStart(String(ev.startHour));
    setFDuration(String(ev.durationHours));
    setFAssignee(ev.assigneeId);
    setFLocation(ev.location ?? "");
    setFDesc(ev.description ?? "");
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fTitle.trim()) return;
    const payload = {
      title: fTitle.trim(),
      type: fType,
      segment,
      date: fDate,
      startHour: Number(fStart),
      durationHours: Number(fDuration),
      assigneeId: fAssignee,
      location: fLocation.trim() || undefined,
      description: fDesc.trim() || undefined,
    };
    if (editing) {
      updateCalendarEvent(editing.id, payload);
      toast.success("Time block updated");
    } else {
      addCalendarEvent({ ...payload, completed: false });
      toast.success(`Scheduled on ${formatShortDate(fDate)} at ${formatHour(Number(fStart))}`);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Header Toolbar */}
      <GlassCard className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm",
              gradient
            )}
          >
            <CalendarClock className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-[15px] font-semibold text-[#1E2C27]">
              {title ?? `${meta.short} Daily Planner`}
            </h3>
            <p className="tabular text-[11.5px] text-[#75847B]">
              {tableRows.length} blocks • {totalHours}h planned • {completedCount} done
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Date Stepper */}
          <div className="flex items-center gap-1">
            <Button
              variant="secondary"
              size="xs"
              onClick={() => stepDate(-1)}
              aria-label="Previous"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <button
              type="button"
              onClick={() => setSelectedDate(todayISO())}
              className="glass-pill tabular cursor-pointer rounded-lg px-3 py-1.5 text-[11.5px] font-semibold text-[#1E2C27] hover:bg-[#FAF9F4]"
            >
              {rangeLabel}
            </button>
            <Button
              variant="secondary"
              size="xs"
              onClick={() => stepDate(1)}
              aria-label="Next"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="glass-subtle inline-flex rounded-xl p-1">
            {(["day", "week", "month"] as const).map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => setScope(sc)}
                className={cn(
                  "cursor-pointer rounded-lg px-2.5 py-1 text-[11.5px] font-medium capitalize transition-all",
                  scope === sc
                    ? "bg-white text-[#1E2C27] shadow-xs ring-1 ring-[#E8E5DA]"
                    : "text-[#75847B] hover:text-[#1E2C27]"
                )}
              >
                {sc}
              </button>
            ))}
          </div>

          <ViewToggle
            value={view}
            onChange={(v) => setView(v as "table" | "calendar")}
            options={[
              { value: "table", label: "Table", icon: <Table2 className="h-3.5 w-3.5" /> },
              { value: "calendar", label: "Calendar", icon: <CalendarDays className="h-3.5 w-3.5" /> },
            ]}
          />

          <Button
            variant="gradient"
            gradientClass={gradient}
            size="sm"
            onClick={() => openCreate(selectedDate, 10)}
          >
            <Plus className="h-3.5 w-3.5" />
            Block Time
          </Button>
        </div>
      </GlassCard>

      {/* TABLE FORMAT */}
      {view === "table" && (
        <GlassCard className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left">
              <thead className="border-b border-[#E8E5DA] bg-[#F7F5EF] text-[11px] font-semibold tracking-[0.04em] text-[#75847B] uppercase">
                <tr>
                  <th className="w-12 px-4 py-3 text-center">Done</th>
                  <th className="px-3 py-3">Date &amp; Time</th>
                  <th className="px-3 py-3">Activity / Block</th>
                  <th className="px-3 py-3">Type</th>
                  <th className="px-3 py-3">Duration</th>
                  <th className="px-3 py-3">Owner</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EDE4] text-[13px]">
                {tableRows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center">
                      <p className="text-[13px] font-semibold text-[#1E2C27]">
                        No time blocks planned for{" "}
                        {scope === "day"
                          ? formatShortDate(selectedDate)
                          : scope === "week"
                          ? "this week"
                          : rangeLabel}
                      </p>
                      <Button
                        size="xs"
                        variant="secondary"
                        className="mt-3"
                        onClick={() => openCreate(selectedDate, 10)}
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Time Block
                      </Button>
                    </td>
                  </tr>
                ) : (
                  tableRows.map((block) => {
                    const owner = data.team.find((m) => m.id === block.assigneeId);
                    const tm = EVENT_TYPE_META[block.type];
                    return (
                      <tr
                        key={block.id}
                        className={cn(
                          "transition-colors hover:bg-[#FAF9F4]",
                          block.completed && "bg-[#E9F3EA]/45"
                        )}
                      >
                        <td className="px-4 py-3.5 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              updateCalendarEvent(block.id, { completed: !block.completed })
                            }
                            className="cursor-pointer text-[#93A098] transition-colors hover:text-[#174C3C]"
                            aria-label="Toggle completed"
                          >
                            {block.completed ? (
                              <CheckCircle2 className="mx-auto h-5 w-5 text-[#174C3C]" />
                            ) : (
                              <Circle className="mx-auto h-5 w-5" />
                            )}
                          </button>
                        </td>
                        <td className="tabular px-3 py-3.5">
                          <p className="text-[12.5px] font-semibold text-[#1E2C27]">
                            {formatHour(block.startHour)} – {formatHour(block.startHour + block.durationHours)}
                          </p>
                          <p className="text-[11px] text-[#75847B]">{formatShortDate(block.date)}</p>
                        </td>
                        <td className="px-3 py-3.5">
                          <p
                            className={cn(
                              "font-semibold text-[#1E2C27]",
                              block.completed && "line-through opacity-55"
                            )}
                          >
                            {block.title}
                          </p>
                          {(block.location || block.description) && (
                            <p className="mt-0.5 text-[11.5px] text-[#75847B]">
                              {block.location && (
                                <span className="mr-2 inline-flex items-center gap-0.5">
                                  <MapPin className="h-3 w-3" />
                                  {block.location}
                                </span>
                              )}
                              {block.description}
                            </p>
                          )}
                        </td>
                        <td className="px-3 py-3.5">
                          <Badge className={tm.badge}>{tm.label}</Badge>
                        </td>
                        <td className="tabular px-3 py-3.5 text-[12px] font-semibold text-[#55665D]">
                          {block.durationHours}h
                        </td>
                        <td className="px-3 py-3.5">
                          {owner && (
                            <div className="flex items-center gap-2">
                              <Avatar
                                initials={owner.avatarInitials}
                                color={owner.avatarColor}
                                size="xs"
                              />
                              <span className="text-[12px] font-medium text-[#55665D]">
                                {owner.name.split(" ")[0]}
                              </span>
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEdit(block)}
                              className="cursor-pointer rounded-lg border border-[#E8E5DA] bg-white p-1.5 text-[#55665D] hover:border-[#174C3C] hover:text-[#174C3C]"
                              aria-label="Edit block"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                deleteCalendarEvent(block.id);
                                toast.info("Time block removed");
                              }}
                              className="cursor-pointer rounded-lg border border-[#E8E5DA] bg-white p-1.5 text-[#93A098] hover:border-[#B85C5C] hover:text-[#B85C5C]"
                              aria-label="Delete block"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {/* CALENDAR FORMAT (DAY / WEEK / MONTH) */}
      {view === "calendar" && scope === "month" && (
        <GlassCard className="p-4">
          <div className="grid grid-cols-7 gap-1 pb-2 text-center text-[11px] font-semibold text-[#75847B] uppercase">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {monthCells.map((cell) => {
              const cellEvents = segmentEvents.filter((e) => e.date === cell.iso);
              const isToday = cell.iso === todayISO();
              return (
                <div
                  key={cell.iso}
                  onClick={() => openCreate(cell.iso, 10)}
                  className={cn(
                    "min-h-[96px] cursor-pointer rounded-xl border p-2 transition-colors hover:bg-white",
                    cell.inMonth
                      ? "border-[#E8E5DA] bg-[#FAF9F4]/80"
                      : "border-transparent bg-[#F0EDE4]/40 opacity-50",
                    isToday && "ring-2 ring-[#174C3C]"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "tabular inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold",
                        isToday ? "bg-[#174C3C] text-white" : "text-[#1E2C27]"
                      )}
                    >
                      {cell.day}
                    </span>
                    {cellEvents.length > 0 && (
                      <span className="tabular text-[10px] font-semibold text-[#75847B]">
                        {cellEvents.length}
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 space-y-1">
                    {cellEvents.slice(0, 3).map((ev) => (
                      <div
                        key={ev.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          openEdit(ev);
                        }}
                        style={{ backgroundColor: `${meta.hex}18`, color: meta.hex }}
                        className={cn(
                          "truncate rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
                          ev.completed && "line-through opacity-60"
                        )}
                      >
                        {formatHour(ev.startHour)} {ev.title}
                      </div>
                    ))}
                    {cellEvents.length > 3 && (
                      <p className="text-[10px] font-medium text-[#75847B]">
                        +{cellEvents.length - 3} more
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      )}

      {view === "calendar" && scope !== "month" && (
        <GlassCard className="overflow-hidden p-4">
          <div className="overflow-x-auto">
            <div className={cn("min-w-[760px]", scope === "day" && "min-w-0")}>
              {/* Day headers */}
              <div
                className="grid border-b border-[#E8E5DA] pb-2.5"
                style={{
                  gridTemplateColumns: `64px repeat(${scope === "day" ? 1 : 7}, minmax(0, 1fr))`,
                }}
              >
                <div className="self-end px-2 text-[10px] font-semibold text-[#75847B] uppercase">
                  IST
                </div>
                {(scope === "day" ? [selectedDate] : weekDays).map((iso) => {
                  const d = parseISO(iso);
                  const isToday = iso === todayISO();
                  return (
                    <div key={iso} className="flex flex-col items-center">
                      <span className="text-[10.5px] font-semibold text-[#75847B] uppercase">
                        {d.toLocaleDateString("en-IN", { weekday: "short" })}
                      </span>
                      <span
                        className={cn(
                          "tabular mt-1 flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold",
                          isToday ? "bg-[#174C3C] text-white" : "text-[#1E2C27]"
                        )}
                      >
                        {d.getDate()}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Hourly slots */}
              <div
                className="relative grid"
                style={{
                  gridTemplateColumns: `64px repeat(${scope === "day" ? 1 : 7}, minmax(0, 1fr))`,
                  height: `${HOURS.length * HOUR_HEIGHT}px`,
                }}
              >
                <div className="relative border-r border-[#ECE8DE]">
                  {HOURS.map((h, i) => (
                    <div
                      key={h}
                      style={{ top: `${i * HOUR_HEIGHT}px`, height: `${HOUR_HEIGHT}px` }}
                      className="tabular absolute right-0 left-0 pr-2 text-right text-[10.5px] font-medium text-[#93A098]"
                    >
                      <span className="relative -top-2">{formatHour(h)}</span>
                    </div>
                  ))}
                </div>

                {(scope === "day" ? [selectedDate] : weekDays).map((iso) => {
                  const colEvents = segmentEvents.filter((e) => e.date === iso);
                  return (
                    <div
                      key={iso}
                      className={cn(
                        "relative border-r border-[#ECE8DE] last:border-r-0",
                        iso === todayISO() && "bg-[#174C3C]/[0.02]"
                      )}
                    >
                      {HOURS.map((h, i) => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => openCreate(iso, h)}
                          style={{ top: `${i * HOUR_HEIGHT}px`, height: `${HOUR_HEIGHT}px` }}
                          className="group absolute right-0 left-0 cursor-pointer border-b border-[#F0EDE4] text-left hover:bg-[#174C3C]/[0.04]"
                          aria-label={`Block ${iso} at ${formatHour(h)}`}
                        >
                          <span className="mt-1 ml-1.5 hidden rounded bg-[#E9F3EA] px-1 py-0.5 text-[9.5px] font-semibold text-[#174C3C] group-hover:inline-block">
                            + {formatHour(h)}
                          </span>
                        </button>
                      ))}

                      {colEvents.map((ev) => {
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
                              borderLeftColor: meta.hex,
                              backgroundColor: `${meta.hex}18`,
                            }}
                            className={cn(
                              "absolute right-1 left-1 z-10 cursor-pointer overflow-hidden rounded-lg border border-white border-l-[3px] px-1.5 py-1 text-left shadow-xs transition-all hover:z-20 hover:shadow-md",
                              ev.completed && "opacity-55"
                            )}
                          >
                            <p
                              className="tabular truncate text-[9.5px] font-semibold"
                              style={{ color: meta.hex }}
                            >
                              {formatHour(ev.startHour)} • {ev.durationHours}h
                            </p>
                            <p
                              className={cn(
                                "truncate text-[11px] font-semibold text-[#1E2C27]",
                                ev.completed && "line-through"
                              )}
                            >
                              {ev.title}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </GlassCard>
      )}

      {/* OPEN SEGMENT TASKS STRIP */}
      {segmentTasks.length > 0 && (
        <GlassCard className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-[13px] font-semibold text-[#1E2C27]">
              Open {meta.short} Tasks
            </h4>
            <Badge className={cn(meta.badgeBg, meta.badgeText)}>
              {segmentTasks.length}
            </Badge>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {segmentTasks.map((task) => {
              const owner = data.team.find((m) => m.id === task.assigneeId);
              return (
                <div
                  key={task.id}
                  className="flex flex-col justify-between gap-2.5 rounded-xl border border-[#E8E5DA] bg-[#FAF9F4] p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[12.5px] font-semibold leading-snug text-[#1E2C27]">
                      {task.title}
                    </p>
                    <Badge
                      className={cn(
                        "uppercase",
                        task.priority === "urgent"
                          ? "bg-[#F8ECEC] text-[#944444]"
                          : task.priority === "high"
                          ? "bg-[#FBF0DF] text-[#9A4A22]"
                          : "bg-[#F0EDE4] text-[#55665D]"
                      )}
                    >
                      {task.priority}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[11px] text-[#75847B]">
                      {owner && (
                        <Avatar initials={owner.avatarInitials} color={owner.avatarColor} size="xs" />
                      )}
                      <span className="tabular">Due {formatShortDate(task.dueDate)}</span>
                    </div>
                    <Button
                      size="xs"
                      variant="secondary"
                      onClick={() => openCreate(selectedDate, 11, task.title, "task")}
                    >
                      + Schedule
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      )}

      {/* ADD / EDIT TIME-BLOCK MODAL */}
      <GlassModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Time Block" : `Block ${meta.short} Time`}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Field label="Title">
            <Input
              value={fTitle}
              onChange={(e) => setFTitle(e.target.value)}
              placeholder={`e.g., Follow-up calls or ${meta.short} prep`}
              required
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Type">
              <Select
                value={fType}
                onChange={(e) => setFType(e.target.value as CalendarEventType)}
              >
                <option value="follow_up">Follow-Up</option>
                <option value="task">Task Block</option>
                <option value="event">Event / Meeting</option>
                <option value="training">Training</option>
                <option value="content">Content</option>
              </Select>
            </Field>
            <Field label="Owner">
              <Select value={fAssignee} onChange={(e) => setFAssignee(e.target.value)}>
                {data.team.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </Select>
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Date">
              <Input type="date" value={fDate} onChange={(e) => setFDate(e.target.value)} required />
            </Field>
            <Field label="Start Time">
              <Select value={fStart} onChange={(e) => setFStart(e.target.value)}>
                {START_HOURS.map((h) => (
                  <option key={h} value={String(h)}>{formatHour(h)}</option>
                ))}
              </Select>
            </Field>
            <Field label="Duration">
              <Select value={fDuration} onChange={(e) => setFDuration(e.target.value)}>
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
          <Field label="Location / Meet Link">
            <Input
              value={fLocation}
              onChange={(e) => setFLocation(e.target.value)}
              placeholder="Office / Google Meet / Campus"
            />
          </Field>
          <Field label="Notes">
            <Textarea rows={2} value={fDesc} onChange={(e) => setFDesc(e.target.value)} />
          </Field>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            {editing ? (
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    updateCalendarEvent(editing.id, { completed: !editing.completed });
                    setModalOpen(false);
                  }}
                >
                  <CheckCircle2 className="h-4 w-4 text-[#174C3C]" />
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
              <span />
            )}
            <div className="flex gap-2">
              <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="gradient" gradientClass={gradient}>
                {editing ? "Save Changes" : "Add Time Block"}
              </Button>
            </div>
          </div>
        </form>
      </GlassModal>
    </div>
  );
}

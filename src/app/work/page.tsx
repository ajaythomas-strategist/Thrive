"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  FolderKanban,
  KanbanSquare,
  List,
  CheckSquare,
  CalendarDays,
  Plus,
  CheckCircle2,
  Circle,
  MessageSquare,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { useThrive } from "@/lib/data/store";
import type {
  SegmentKey,
  TaskPriority,
  TaskStatus,
  WorkTask,
} from "@/types/domain";
import {
  SEGMENT_META,
  formatShortDate,
  todayISO,
  cn,
} from "@/lib/utils";
import {
  AnimatedTabs,
  GlassModal,
  PageShell,
  SlideDrawer,
} from "@/components/motion/primitives";
import {
  Avatar,
  Badge,
  Button,
  Field,
  GlassCard,
  Input,
  ProgressBar,
  SectionHeader,
  Select,
  Textarea,
} from "@/components/ui/glass";
import { GoogleStyleCalendar } from "@/components/features/work/google-calendar";

type WorkTab = "projects" | "board" | "list" | "my_tasks" | "calendar";

const STATUS_COLUMNS: { key: TaskStatus; label: string; color: string }[] = [
  { key: "backlog", label: "Backlog", color: "bg-slate-400" },
  { key: "todo", label: "To Do", color: "bg-sky-500" },
  { key: "in_progress", label: "In Progress", color: "bg-indigo-600" },
  { key: "in_review", label: "In Review", color: "bg-amber-500" },
  { key: "done", label: "Done", color: "bg-emerald-500" },
];

const PRIORITY_STYLE: Record<TaskPriority, string> = {
  low: "bg-slate-500/12 text-slate-600",
  medium: "bg-sky-500/12 text-sky-700",
  high: "bg-amber-500/15 text-amber-800",
  urgent: "bg-rose-500/15 text-rose-700",
};

function WorkContent() {
  const sp = useSearchParams();
  const initialTab = (sp.get("tab") as WorkTab) || "board";
  const [tab, setTab] = useState<WorkTab>(
    ["projects", "board", "list", "my_tasks", "calendar"].includes(initialTab)
      ? initialTab
      : "board"
  );

  const {
    data,
    activeUser,
    addTask,
    updateTask,
    moveTaskStatus,
    deleteTask,
    toggleSubtask,
    addSubtask,
    addTaskComment,
    addInternalProject,
    addCalendarEvent,
  } = useThrive();

  const [segmentFilter, setSegmentFilter] = useState<SegmentKey | "all">("all");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [dragTaskId, setDragTaskId] = useState<string | null>(null);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [projModalOpen, setProjModalOpen] = useState(false);
  const [newSubtaskText, setNewSubtaskText] = useState("");
  const [newCommentText, setNewCommentText] = useState("");

  // New Task Form
  const [tTitle, setTTitle] = useState("");
  const [tDesc, setTDesc] = useState("");
  const [tSegment, setTSegment] = useState<SegmentKey>("colleges");
  const [tPriority, setTPriority] = useState<TaskPriority>("high");
  const [tStatus, setTStatus] = useState<TaskStatus>("todo");
  const [tAssignee, setTAssignee] = useState(activeUser.id);
  const [tDue, setTDue] = useState(todayISO());
  const [tHours, setTHours] = useState("1.5");

  // New Internal Project Form
  const [pName, setPName] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pSegment, setPSegment] = useState<SegmentKey>("colleges");
  const [pDue, setPDue] = useState("2027-02-15");

  const filteredTasks = useMemo(
    () =>
      data.tasks.filter((t) =>
        segmentFilter === "all" ? true : t.segment === segmentFilter
      ),
    [data.tasks, segmentFilter]
  );

  const myTasks = useMemo(
    () => filteredTasks.filter((t) => t.assigneeId === activeUser.id),
    [filteredTasks, activeUser.id]
  );

  const selectedTask: WorkTask | undefined = data.tasks.find(
    (t) => t.id === selectedTaskId
  );

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tTitle.trim()) return;
    addTask({
      title: tTitle.trim(),
      description: tDesc.trim(),
      status: tStatus,
      priority: tPriority,
      segment: tSegment,
      assigneeId: tAssignee,
      dueDate: tDue,
      estimatedHours: Number(tHours) || 1,
      labels: [SEGMENT_META[tSegment].short],
    });
    setTTitle("");
    setTDesc("");
    setTaskModalOpen(false);
    toast.success("Task added to board");
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) return;
    addInternalProject({
      name: pName.trim(),
      description: pDesc.trim(),
      segment: pSegment,
      ownerId: activeUser.id,
      status: "planning",
      progress: 0,
      dueDate: pDue,
      color: SEGMENT_META[pSegment].hex,
    });
    setPName("");
    setPDesc("");
    setProjModalOpen(false);
    toast.success("Project created");
  };

  return (
    <PageShell>
      <SectionHeader
        title="Projects & Tasks"
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => setProjModalOpen(true)}>
              <Plus className="h-4 w-4" />
              New Project
            </Button>
            <Button size="sm" onClick={() => setTaskModalOpen(true)}>
              <Plus className="h-4 w-4" />
              New Task
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <AnimatedTabs<WorkTab>
          layoutId="work-subtabs"
          value={tab}
          onChange={setTab}
          options={[
            { value: "projects", label: "Projects", badge: data.internalProjects.length, icon: <FolderKanban className="h-4 w-4" /> },
            { value: "board", label: "Board", badge: filteredTasks.length, icon: <KanbanSquare className="h-4 w-4" /> },
            { value: "list", label: "List", icon: <List className="h-4 w-4" /> },
            { value: "my_tasks", label: "My Tasks", badge: myTasks.filter((t) => t.status !== "done").length, icon: <CheckSquare className="h-4 w-4" /> },
            { value: "calendar", label: "Calendar", icon: <CalendarDays className="h-4 w-4" /> },
          ]}
        />

        {tab !== "calendar" && (
          <Select
            className="w-auto min-w-[170px] py-2 text-xs font-semibold"
            value={segmentFilter}
            onChange={(e) => setSegmentFilter(e.target.value as SegmentKey | "all")}
          >
            <option value="all">All Segments</option>
            <option value="colleges">Colleges</option>
            <option value="courses">Online &amp; Office Courses</option>
            <option value="projects">Client Projects</option>
            <option value="corporate">Corporate</option>
            <option value="marketing">Marketing</option>
            <option value="work">Internal Work</option>
          </Select>
        )}
      </div>

      {/* PROJECTS */}
      {tab === "projects" && (
        <div className="grid gap-4 md:grid-cols-2">
          {data.internalProjects.map((proj) => {
            const owner = data.team.find((m) => m.id === proj.ownerId);
            const seg = SEGMENT_META[proj.segment];
            return (
              <GlassCard key={proj.id} hover className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Badge className={cn(seg.badgeBg, seg.badgeText)}>{seg.short}</Badge>
                    <h3 className="mt-2 text-base font-semibold text-slate-900">
                      {proj.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {proj.description}
                    </p>
                  </div>
                  <Badge className="bg-slate-900/6 text-slate-700 capitalize">
                    {proj.status.replace("_", " ")}
                  </Badge>
                </div>
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>Progress</span>
                    <span className="tabular">{proj.progress}%</span>
                  </div>
                  <ProgressBar value={proj.progress} gradientClass={seg.gradient} />
                </div>
                <div className="flex items-center justify-between border-t border-slate-900/6 pt-3 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    {owner && (
                      <Avatar
                        initials={owner.avatarInitials}
                        color={owner.avatarColor}
                        size="xs"
                      />
                    )}
                    <span className="font-semibold text-slate-700">{owner?.name}</span>
                  </div>
                  <span className="tabular font-semibold">Due {formatShortDate(proj.dueDate)}</span>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {/* KANBAN BOARD */}
      {tab === "board" && (
        <div className="flex gap-3.5 overflow-x-auto pb-4">
          {STATUS_COLUMNS.map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col.key);
            return (
              <div
                key={col.key}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragTaskId) {
                    moveTaskStatus(dragTaskId, col.key);
                    toast.success(`Moved to ${col.label}`);
                    setDragTaskId(null);
                  }
                }}
                className="glass-subtle min-h-[340px] w-[268px] shrink-0 rounded-2xl p-3"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={cn("h-2.5 w-2.5 rounded-full", col.color)} />
                    <h3 className="text-xs font-semibold tracking-wide text-slate-800 uppercase">
                      {col.label}
                    </h3>
                  </div>
                  <span className="tabular rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                    {colTasks.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {colTasks.map((task) => {
                    const seg = SEGMENT_META[task.segment];
                    const owner = data.team.find((m) => m.id === task.assigneeId);
                    const doneSub = task.subtasks.filter((s) => s.done).length;
                    return (
                      <div
                        key={task.id}
                        draggable
                        onDragStart={() => setDragTaskId(task.id)}
                        onClick={() => setSelectedTaskId(task.id)}
                        className="cursor-pointer rounded-2xl border border-white/95 bg-white/85 p-3 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <Badge className={cn(seg.badgeBg, seg.badgeText)}>
                            {seg.short}
                          </Badge>
                          <span
                            className={cn(
                              "rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase",
                              PRIORITY_STYLE[task.priority]
                            )}
                          >
                            {task.priority}
                          </span>
                        </div>
                        <p className="mt-2 text-xs font-bold leading-snug text-slate-900">
                          {task.title}
                        </p>
                        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                          <div className="flex items-center gap-2">
                            {task.subtasks.length > 0 && (
                              <span className="tabular font-semibold">
                                ✓ {doneSub}/{task.subtasks.length}
                              </span>
                            )}
                            {task.comments.length > 0 && (
                              <span className="inline-flex items-center gap-0.5">
                                <MessageSquare className="h-3 w-3" /> {task.comments.length}
                              </span>
                            )}
                            <span className="tabular">{formatShortDate(task.dueDate)}</span>
                          </div>
                          {owner && (
                            <Avatar
                              initials={owner.avatarInitials}
                              color={owner.avatarColor}
                              size="xs"
                              title={owner.name}
                            />
                          )}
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

      {/* LIST VIEW */}
      {tab === "list" && (
        <GlassCard className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-slate-900/8 bg-slate-50/70 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3.5">Task</th>
                  <th className="px-4 py-3.5">Segment</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Priority</th>
                  <th className="px-4 py-3.5">Assignee</th>
                  <th className="px-4 py-3.5">Due Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/6">
                {filteredTasks.map((task) => {
                  const seg = SEGMENT_META[task.segment];
                  const owner = data.team.find((m) => m.id === task.assigneeId);
                  return (
                    <tr
                      key={task.id}
                      onClick={() => setSelectedTaskId(task.id)}
                      className="cursor-pointer transition-colors hover:bg-white/70"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-slate-900">{task.title}</p>
                        {task.projectRef && (
                          <p className="text-[11px] text-slate-500">{task.projectRef}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge className={cn(seg.badgeBg, seg.badgeText)}>{seg.short}</Badge>
                      </td>
                      <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                        <Select
                          className="w-36 py-1.5 text-xs font-semibold"
                          value={task.status}
                          onChange={(e) => moveTaskStatus(task.id, e.target.value as TaskStatus)}
                        >
                          {STATUS_COLUMNS.map((c) => (
                            <option key={c.key} value={c.key}>
                              {c.label}
                            </option>
                          ))}
                        </Select>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge className={cn("uppercase", PRIORITY_STYLE[task.priority])}>
                          {task.priority}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        {owner && (
                          <div className="flex items-center gap-2">
                            <Avatar
                              initials={owner.avatarInitials}
                              color={owner.avatarColor}
                              size="xs"
                            />
                            <span className="text-xs font-semibold text-slate-700">
                              {owner.name}
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="tabular px-4 py-3.5 text-xs font-semibold text-slate-600">
                        {formatShortDate(task.dueDate)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {/* MY TASKS */}
      {tab === "my_tasks" && (
        <GlassCard className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-900/8 pb-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                {activeUser.name}&rsquo;s Tasks
              </h3>
            </div>
            <Badge className="bg-indigo-500/12 text-indigo-700">{myTasks.length} tasks</Badge>
          </div>
          {myTasks.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              Nothing assigned yet under this filter.
            </p>
          ) : (
            myTasks.map((t) => {
              const seg = SEGMENT_META[t.segment];
              return (
                <div
                  key={t.id}
                  onClick={() => setSelectedTaskId(t.id)}
                  className="glass-subtle flex cursor-pointer items-center gap-3 rounded-2xl p-3.5 hover:bg-white/85"
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      moveTaskStatus(t.id, t.status === "done" ? "todo" : "done");
                    }}
                    className="cursor-pointer text-slate-400 hover:text-emerald-600"
                  >
                    {t.status === "done" ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <Circle className="h-5 w-5" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className={cn(
                        "text-sm font-bold text-slate-900",
                        t.status === "done" && "line-through opacity-55"
                      )}
                    >
                      {t.title}
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <Badge className={cn(seg.badgeBg, seg.badgeText)}>{seg.short}</Badge>
                      <span className="tabular text-xs text-slate-500">
                        Due {formatShortDate(t.dueDate)}
                      </span>
                    </div>
                  </div>
                  <Badge className={cn("uppercase", PRIORITY_STYLE[t.priority])}>
                    {t.priority}
                  </Badge>
                </div>
              );
            })
          )}
        </GlassCard>
      )}

      {/* GOOGLE CALENDAR-STYLE TIME BLOCKER */}
      {tab === "calendar" && <GoogleStyleCalendar />}

      {/* Task Slide Drawer */}
      <SlideDrawer
        open={Boolean(selectedTask)}
        onClose={() => setSelectedTaskId(null)}
        title={selectedTask?.title ?? ""}
        subtitle={
          selectedTask
            ? `${SEGMENT_META[selectedTask.segment].label} • Due ${formatShortDate(selectedTask.dueDate)}`
            : ""
        }
      >
        {selectedTask && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Status">
                <Select
                  value={selectedTask.status}
                  onChange={(e) => moveTaskStatus(selectedTask.id, e.target.value as TaskStatus)}
                >
                  {STATUS_COLUMNS.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Priority">
                <Select
                  value={selectedTask.priority}
                  onChange={(e) =>
                    updateTask(selectedTask.id, { priority: e.target.value as TaskPriority })
                  }
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </Select>
              </Field>
            </div>

            <div className="rounded-2xl bg-slate-900/[0.04] p-3.5 text-sm text-slate-700">
              {selectedTask.description || "No description provided."}
            </div>

            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              onClick={() => {
                addCalendarEvent({
                  title: selectedTask.title,
                  type: "task",
                  segment: selectedTask.segment,
                  date: todayISO(),
                  startHour: 14,
                  durationHours: Math.max(0.5, Math.min(3, selectedTask.estimatedHours || 1)),
                  assigneeId: selectedTask.assigneeId,
                  description: selectedTask.description,
                });
                toast.success("Time-blocked on Today's Calendar at 2:00 PM");
              }}
            >
              <CalendarDays className="h-4 w-4 text-indigo-600" />
              Block Time on Today&rsquo;s Calendar
            </Button>

            {/* Subtasks */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Subtasks ({selectedTask.subtasks.filter((s) => s.done).length}/
                {selectedTask.subtasks.length})
              </h4>
              {selectedTask.subtasks.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => toggleSubtask(selectedTask.id, st.id)}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl bg-white/75 px-3 py-2 text-left text-xs font-semibold text-slate-800 ring-1 ring-slate-900/5 hover:bg-white"
                >
                  {st.done ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Circle className="h-4 w-4 text-slate-400" />
                  )}
                  <span className={st.done ? "line-through opacity-60" : ""}>{st.title}</span>
                </button>
              ))}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newSubtaskText.trim()) return;
                  addSubtask(selectedTask.id, newSubtaskText.trim());
                  setNewSubtaskText("");
                }}
                className="flex gap-2"
              >
                <Input
                  placeholder="Add checklist item..."
                  value={newSubtaskText}
                  onChange={(e) => setNewSubtaskText(e.target.value)}
                  className="py-2 text-xs"
                />
                <Button type="submit" size="sm" variant="secondary">
                  Add
                </Button>
              </form>
            </div>

            {/* Comments */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                Comments
              </h4>
              {selectedTask.comments.map((cm) => {
                const author = data.team.find((m) => m.id === cm.authorId);
                return (
                  <div key={cm.id} className="rounded-2xl bg-white/80 p-3 ring-1 ring-slate-900/5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-900">{author?.name}</span>
                      <span className="text-slate-400">{cm.createdAt}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-700">{cm.text}</p>
                  </div>
                );
              })}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newCommentText.trim()) return;
                  addTaskComment(selectedTask.id, newCommentText.trim());
                  setNewCommentText("");
                }}
                className="flex gap-2"
              >
                <Input
                  placeholder="Write an update..."
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  className="py-2 text-xs"
                />
                <Button type="submit" size="sm">
                  Post
                </Button>
              </form>
            </div>

            <div className="border-t border-slate-900/8 pt-4">
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  deleteTask(selectedTask.id);
                  setSelectedTaskId(null);
                  toast.info("Task deleted");
                }}
              >
                <Trash2 className="h-4 w-4" />
                Delete Task
              </Button>
            </div>
          </div>
        )}
      </SlideDrawer>

      {/* Create Task Modal */}
      <GlassModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        title="Create New Task"
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <Field label="Task Title">
            <Input value={tTitle} onChange={(e) => setTTitle(e.target.value)} required placeholder="e.g., Follow up college department" />
          </Field>
          <Field label="Description">
            <Textarea value={tDesc} onChange={(e) => setTDesc(e.target.value)} rows={2} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Segment">
              <Select value={tSegment} onChange={(e) => setTSegment(e.target.value as SegmentKey)}>
                <option value="colleges">Colleges</option>
                <option value="courses">Online &amp; Office Courses</option>
                <option value="projects">Client Projects</option>
                <option value="corporate">Corporate</option>
                <option value="marketing">Marketing</option>
                <option value="work">Internal Work</option>
              </Select>
            </Field>
            <Field label="Assignee">
              <Select value={tAssignee} onChange={(e) => setTAssignee(e.target.value)}>
                {data.team.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </Select>
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Status">
              <Select value={tStatus} onChange={(e) => setTStatus(e.target.value as TaskStatus)}>
                {STATUS_COLUMNS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
              </Select>
            </Field>
            <Field label="Priority">
              <Select value={tPriority} onChange={(e) => setTPriority(e.target.value as TaskPriority)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </Select>
            </Field>
            <Field label="Due Date">
              <Input type="date" value={tDue} onChange={(e) => setTDue(e.target.value)} required />
            </Field>
          </div>
          <Field label="Estimated Hours">
            <Input type="number" step="0.5" min="0.5" value={tHours} onChange={(e) => setTHours(e.target.value)} />
          </Field>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setTaskModalOpen(false)}>Cancel</Button>
            <Button type="submit">Create Task</Button>
          </div>
        </form>
      </GlassModal>

      {/* Create Internal Project Modal */}
      <GlassModal
        open={projModalOpen}
        onClose={() => setProjModalOpen(false)}
        title="New Initiative / Project"
      >
        <form onSubmit={handleCreateProject} className="space-y-4">
          <Field label="Project Name">
            <Input value={pName} onChange={(e) => setPName(e.target.value)} required placeholder="e.g., Summer Python Workshop Campaign" />
          </Field>
          <Field label="Description">
            <Textarea value={pDesc} onChange={(e) => setPDesc(e.target.value)} rows={2} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Segment">
              <Select value={pSegment} onChange={(e) => setPSegment(e.target.value as SegmentKey)}>
                <option value="colleges">Colleges</option>
                <option value="courses">Online &amp; Office Courses</option>
                <option value="projects">Client Projects</option>
                <option value="corporate">Corporate</option>
                <option value="marketing">Marketing</option>
                <option value="work">Internal Work</option>
              </Select>
            </Field>
            <Field label="Target Date">
              <Input type="date" value={pDue} onChange={(e) => setPDue(e.target.value)} />
            </Field>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setProjModalOpen(false)}>Cancel</Button>
            <Button type="submit">Create Project</Button>
          </div>
        </form>
      </GlassModal>
    </PageShell>
  );
}

export default function WorkPage() {
  return (
    <Suspense fallback={<div className="glass-panel h-96 animate-pulse rounded-2xl" />}>
      <WorkContent />
    </Suspense>
  );
}

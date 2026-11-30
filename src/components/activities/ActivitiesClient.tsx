"use client";

import React, { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateCards";

interface FollowUpRow {
  id: string;
  title: string;
  business_division: string;
  due_at: string;
  priority: string;
  status: string;
  isOverdue: boolean;
}

interface ActivityRow {
  id: string;
  activity_type: string;
  subject: string;
  business_division: string;
  occurred_at: string;
}

export function ActivitiesClient() {
  const [followUps, setFollowUps] = useState<FollowUpRow[]>([]);
  const [activities, setActivities] = useState<ActivityRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [fuTitle, setFuTitle] = useState("");
  const [fuDivision, setFuDivision] = useState("Training BD");
  const [fuPriority, setFuPriority] = useState("High");
  const [fuDue, setFuDue] = useState("2026-12-05T10:00");

  const [actType, setActType] = useState("Call");
  const [actSubject, setActSubject] = useState("");

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [fuRes, actRes] = await Promise.all([
        fetch("/api/thrive/follow-ups"),
        fetch("/api/thrive/activities"),
      ]);
      const fuJson = (await fuRes.json()) as { data?: FollowUpRow[]; error?: string };
      const actJson = (await actRes.json()) as { data?: ActivityRow[] };
      if (!fuRes.ok) {
        setError(fuJson.error ?? "Failed to load follow-ups.");
        return;
      }
      setFollowUps(fuJson.data ?? []);
      setActivities(actJson.data ?? []);
    } catch {
      setError("Network error while loading activities.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function handleCreateFollowUp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const res = await fetch("/api/thrive/follow-ups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: fuTitle,
        businessDivision: fuDivision,
        priority: fuPriority,
        dueAt: new Date(fuDue).toISOString(),
      }),
    });
    if (!res.ok) {
      const json = (await res.json()) as { error?: string };
      setError(json.error ?? "Failed to schedule follow-up.");
      return;
    }
    setFuTitle("");
    setSuccess("Follow-up scheduled.");
    await loadAll();
  }

  async function handleCompleteFollowUp(id: string) {
    const res = await fetch("/api/thrive/follow-ups", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        status: "Completed",
        completionOutcome: "Completed via THRIVE Follow-up Queue",
      }),
    });
    if (res.ok) {
      setSuccess("Follow-up marked Completed.");
      await loadAll();
    }
  }

  async function handleCreateActivity(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const res = await fetch("/api/thrive/activities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        activityType: actType,
        subject: actSubject,
        businessDivision: fuDivision,
      }),
    });
    if (res.ok) {
      setActSubject("");
      setSuccess("Activity logged.");
      await loadAll();
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <form onSubmit={handleCreateFollowUp} className="grid gap-2 rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-slate-900">Schedule Follow-up</h2>
          <input
            type="text"
            required
            placeholder="Follow-up Title"
            value={fuTitle}
            onChange={(e) => setFuTitle(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
          />
          <div className="grid grid-cols-3 gap-2">
            <select
              aria-label="Division"
              value={fuDivision}
              onChange={(e) => setFuDivision(e.target.value)}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            >
              <option value="Training BD">Training BD</option>
              <option value="Project BD">Project BD</option>
              <option value="Sales">Sales</option>
              <option value="CRM">CRM</option>
            </select>
            <select
              aria-label="Priority"
              value={fuPriority}
              onChange={(e) => setFuPriority(e.target.value)}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            >
              <option value="Low">Low</option>
              <option value="Normal">Normal</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </select>
            <input
              type="datetime-local"
              value={fuDue}
              onChange={(e) => setFuDue(e.target.value)}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            />
          </div>
          <button type="submit" className="rounded-lg bg-blue-900 px-4 py-1.5 text-xs font-medium text-white">
            + Schedule Follow-up
          </button>
        </form>

        <form onSubmit={handleCreateActivity} className="grid gap-2 rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="text-sm font-semibold text-slate-900">Log Commercial Activity</h2>
          <div className="flex gap-2">
            <select
              aria-label="Activity Type"
              value={actType}
              onChange={(e) => setActType(e.target.value)}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
            >
              <option value="Call">Call</option>
              <option value="Meeting">Meeting</option>
              <option value="Email">Email</option>
              <option value="Demo">Demo</option>
              <option value="Note">Note</option>
            </select>
            <input
              type="text"
              required
              placeholder="Activity subject..."
              value={actSubject}
              onChange={(e) => setActSubject(e.target.value)}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
            />
          </div>
          <button type="submit" className="rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-medium text-white">
            + Log Activity
          </button>
        </form>
      </div>

      {success ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-900">
          {success}
        </div>
      ) : null}
      {error ? <ErrorState title="Activities Error" message={error} /> : null}

      {loading ? (
        <LoadingState label="Loading follow-ups & activities..." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="mb-3 text-sm font-semibold text-slate-900">Follow-up Queue ({followUps.length})</h3>
            {followUps.length === 0 ? (
              <EmptyState title="No Follow-ups" description="Schedule a follow-up above." />
            ) : (
              <ul className="space-y-2 text-xs">
                {followUps.map((f) => (
                  <li key={f.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-2.5">
                    <div>
                      <p className="font-medium text-slate-900">{f.title}</p>
                      <p className="text-slate-500">
                        {f.priority} • {f.status} {f.isOverdue ? "• OVERDUE" : ""}
                      </p>
                    </div>
                    {f.status === "Pending" ? (
                      <button
                        type="button"
                        onClick={() => void handleCompleteFollowUp(f.id)}
                        className="rounded border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800"
                      >
                        Complete
                      </button>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="mb-3 text-sm font-semibold text-slate-900">Activity History ({activities.length})</h3>
            {activities.length === 0 ? (
              <EmptyState title="No Activities" description="Log a call, meeting, or demo above." />
            ) : (
              <ul className="space-y-2 text-xs">
                {activities.map((a) => (
                  <li key={a.id} className="rounded-lg border border-slate-100 p-2.5">
                    <span className="font-semibold text-blue-900">[{a.activity_type}]</span>{" "}
                    <span className="font-medium text-slate-900">{a.subject}</span>
                    <p className="mt-0.5 text-slate-500">{a.business_division}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

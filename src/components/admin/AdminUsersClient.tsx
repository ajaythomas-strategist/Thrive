"use client";

import React, { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateCards";
import { BUSINESS_DIVISIONS, THRIVE_ROLES, type BusinessDivision, type ThriveRole } from "@/lib/rbac/types";

interface AdminUserRow {
  id: string;
  email: string;
  full_name: string;
  role?: ThriveRole;
  division: string;
  status: string;
}

export function AdminUsersClient() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<ThriveRole>("sales");
  const [division, setDivision] = useState<BusinessDivision>("Sales");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/thrive/admin/users");
      const json = (await res.json()) as { users?: AdminUserRow[]; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Failed to load users.");
        return;
      }
      setUsers(json.users ?? []);
    } catch {
      setError("Network error while loading users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const res = await fetch("/api/thrive/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, fullName, role, division }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(json.error ?? "Failed to invite user.");
      return;
    }
    setEmail("");
    setFullName("");
    setSuccess("User invitation sent.");
    await loadUsers();
  }

  async function handleUpdateUser(id: string, patch: { role?: ThriveRole; status?: string }) {
    const res = await fetch("/api/thrive/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) {
      setSuccess("User updated.");
      await loadUsers();
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleInvite} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-5">
        <input
          type="text"
          required
          placeholder="Full Name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <input
          type="email"
          required
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <select
          aria-label="Role"
          value={role}
          onChange={(e) => setRole(e.target.value as ThriveRole)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        >
          {THRIVE_ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <select
          aria-label="Division"
          value={division}
          onChange={(e) => setDivision(e.target.value as BusinessDivision)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        >
          {BUSINESS_DIVISIONS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <button type="submit" className="rounded-lg bg-blue-900 px-4 py-2 text-xs font-medium text-white">
          + Invite User
        </button>
      </form>

      {success ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-900">
          {success}
        </div>
      ) : null}
      {error ? <ErrorState title="User Admin Error" message={error} /> : null}

      {loading ? (
        <LoadingState label="Loading users..." />
      ) : users.length === 0 ? (
        <EmptyState title="No Users" description="Invite users above." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-2.5">Name</th>
                <th className="px-4 py-2.5">Email</th>
                <th className="px-4 py-2.5">Division</th>
                <th className="px-4 py-2.5">Role</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-2.5 font-medium text-slate-900">{u.full_name}</td>
                  <td className="px-4 py-2.5 text-slate-600">{u.email}</td>
                  <td className="px-4 py-2.5 text-slate-600">{u.division}</td>
                  <td className="px-4 py-2.5">
                    <select
                      aria-label={`Role for ${u.full_name}`}
                      value={u.role ?? "sales"}
                      onChange={(e) => void handleUpdateUser(u.id, { role: e.target.value as ThriveRole })}
                      className="rounded border border-slate-300 px-2 py-1 text-xs"
                    >
                      {THRIVE_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-2.5 text-slate-600">{u.status}</td>
                  <td className="px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        void handleUpdateUser(u.id, {
                          status: u.status === "active" ? "deactivated" : "active",
                        })
                      }
                      className="rounded border border-slate-300 px-2.5 py-1 text-[11px]"
                    >
                      {u.status === "active" ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

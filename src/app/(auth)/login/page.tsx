"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ThriveLogoPlaceholder } from "@/components/brand/ThriveLogoPlaceholder";
import { ErrorState } from "@/components/ui/StateCards";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Unable to sign in.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-slate-50 to-cyan-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-indigo-100/80 bg-white/95 p-8 shadow-xl shadow-indigo-950/5 backdrop-blur">
        <div className="mb-6 flex flex-col items-center text-center">
          <ThriveLogoPlaceholder />
          <p className="mt-2 text-xs font-medium text-slate-500">
            Manage Growth. Build Success.
          </p>
        </div>

        <h1 className="text-lg font-semibold text-slate-900">Sign in to THRIVE</h1>
        <p className="mt-1 text-xs text-slate-500">
          Invitation-only access for authorised KVJ Analytics team members.
        </p>

        {error ? (
          <div className="mt-4">
            <ErrorState title="Sign-in failed" message={error} />
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="email" className="block text-xs font-medium text-slate-700">
              Work Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
              placeholder="name@kvjanalytics.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-medium text-slate-700">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={12}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between text-xs">
            <Link href="/forgot-password" className="font-medium text-blue-800 hover:underline">
              Forgot password?
            </Link>
            <span className="text-slate-400">No public signup</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}

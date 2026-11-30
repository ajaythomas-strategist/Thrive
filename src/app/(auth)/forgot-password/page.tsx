"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ThriveLogoPlaceholder } from "@/components/brand/ThriveLogoPlaceholder";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 flex justify-center">
          <ThriveLogoPlaceholder />
        </div>
        <h1 className="text-lg font-semibold text-slate-900">Reset Password</h1>
        <p className="mt-1 text-xs text-slate-500">
          Password reset links are sent only to verified, active THRIVE accounts.
        </p>

        {submitted ? (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
            If an active THRIVE account exists for <strong>{email}</strong>, a reset link will be dispatched once Supabase Auth is connected (M8).
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="reset-email" className="block text-xs font-medium text-slate-700">
                Registered Email
              </label>
              <input
                id="reset-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
            >
              Request Reset Link
            </button>
          </form>
        )}

        <div className="mt-4 text-center text-xs">
          <Link href="/login" className="font-medium text-blue-800 hover:underline">
            Back to Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

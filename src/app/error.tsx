"use client";

import React from "react";
import { ErrorState } from "@/components/ui/StateCards";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md space-y-4">
        <ErrorState
          title="Application Error"
          message={error.message || "An unexpected error occurred."}
        />
        <button
          type="button"
          onClick={reset}
          className="w-full rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

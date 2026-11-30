import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function AccessDeniedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <ShieldAlert className="mx-auto h-10 w-10 text-red-600" />
        <h1 className="mt-4 text-lg font-semibold text-slate-900">Access Denied</h1>
        <p className="mt-2 text-xs text-slate-600">
          You do not have permission to access this resource, or your THRIVE account is inactive.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-block rounded-lg bg-blue-900 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
        >
          Return to Sign in
        </Link>
      </div>
    </div>
  );
}

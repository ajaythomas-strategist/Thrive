import type { ReactNode } from "react";

/**
 * Ensure all authenticated app routes are always rendered dynamically per-request
 * and never statically prerendered as cached /login redirects when Supabase env
 * vars are absent at build time (e.g. CI builds).
 */
export const dynamic = "force-dynamic";

export default function AuthenticatedAppLayout({ children }: { children: ReactNode }) {
  return children;
}

import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getPublicEnv, getServerSecretKey } from "@/lib/env";

export async function createServerSupabaseClient() {
  const env = getPublicEnv();
  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    throw new Error("Supabase public configuration is not set yet.");
  }

  const cookieStore = await cookies();

  return createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      db: { schema: "thrive" },
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options?: CookieOptions }>) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component where cookie mutation is ignored
          }
        },
      },
    }
  );
}

/**
 * Narrowly scoped server-only client for privileged BFF operations
 * (e.g. trusted audit logging, Super Admin bootstrap).
 * NEVER import or call in browser code, and NEVER use as a substitute for user RLS.
 */
export function createServiceRoleSupabaseClient() {
  if (typeof window !== "undefined") {
    throw new Error("Service role client cannot be used in the browser.");
  }
  const env = getPublicEnv();
  const secretKey = getServerSecretKey();
  if (!env.NEXT_PUBLIC_SUPABASE_URL || !secretKey) {
    throw new Error("Supabase server secret key configuration is not set.");
  }

  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, secretKey, {
    db: { schema: "thrive" },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

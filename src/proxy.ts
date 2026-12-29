import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "@/lib/supabase/config";

function readCookieExpiresAt(cookies: { name: string; value: string }[]): number | null {
  try {
    const authCookies = cookies
      .filter((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"))
      .sort((a, b) => a.name.localeCompare(b.name));
    if (authCookies.length === 0) return null;

    // Reassemble single or chunked (.0, .1, ...) @supabase/ssr cookies
    let raw = authCookies.map((c) => c.value).join("");
    if (raw.startsWith("base64-")) {
      raw = atob(raw.slice(7).replace(/-/g, "+").replace(/_/g, "/"));
    } else {
      raw = decodeURIComponent(raw);
    }

    const parsed = JSON.parse(raw) as { expires_at?: number; access_token?: string };
    if (typeof parsed.expires_at === "number") return parsed.expires_at;

    // Fallback: decode JWT exp claim directly without any network call
    if (typeof parsed.access_token === "string") {
      const payload = parsed.access_token.split(".")[1];
      if (payload) {
        const json = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/"))) as {
          exp?: number;
        };
        if (typeof json.exp === "number") return json.exp;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const { url, anonKey, isConfigured } = getSupabaseConfig();
  if (!isConfigured) return supabaseResponse;

  const isLoginPath = request.nextUrl.pathname.startsWith("/login");
  const allCookies = request.cookies.getAll();
  const hasAuthCookie = allCookies.some(
    (c) => c.name.startsWith("sb-") && c.name.includes("auth-token")
  );

  // Protect all workspace routes: redirect unauthenticated visitors straight to /login
  if (!hasAuthCookie) {
    if (isLoginPath) return supabaseResponse;
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    return NextResponse.redirect(loginUrl);
  }

  // Fast path: if JWT in cookie is still valid (>60s left), skip remote getUser() round-trip!
  // Supabase RLS still validates the JWT on every API query.
  const expiresAt = readCookieExpiresAt(allCookies);
  const nowSec = Math.floor(Date.now() / 1000);
  if (expiresAt !== null && expiresAt - nowSec > 60) {
    return supabaseResponse;
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // Token expired or expiring soon — refresh & validate with Supabase
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !isLoginPath) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    const redirectRes = NextResponse.redirect(loginUrl);
    allCookies
      .filter((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"))
      .forEach((c) => redirectRes.cookies.delete(c.name));
    return redirectRes;
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

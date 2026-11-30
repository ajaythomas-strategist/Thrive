import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { authorizeApiRequest, recordAuditEvent } from "@/lib/auth/session";
import { encryptOAuthToken } from "@/lib/security/crypto";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const auth = await authorizeApiRequest("email_mailbox", "create");
  if ("response" in auth) return auth.response;

  const { searchParams } = new URL(request.url);
  const provider = searchParams.get("provider");
  const code = searchParams.get("code");
  const state = searchParams.get("state");

  if ((provider !== "gmail" && provider !== "outlook") || !code || !state) {
    return NextResponse.json({ error: "Invalid OAuth callback parameters." }, { status: 400 });
  }

  const cookieStore = await cookies();
  const expectedState = cookieStore.get("thrive_oauth_state")?.value;
  if (!expectedState || expectedState !== state) {
    return NextResponse.json({ error: "Invalid OAuth CSRF state." }, { status: 403 });
  }

  const clientId =
    provider === "gmail"
      ? process.env.GOOGLE_OAUTH_CLIENT_ID
      : process.env.MICROSOFT_OAUTH_CLIENT_ID;
  const clientSecret =
    provider === "gmail"
      ? process.env.GOOGLE_OAUTH_CLIENT_SECRET
      : process.env.MICROSOFT_OAUTH_CLIENT_SECRET;

  const encryptionKey = process.env.OAUTH_TOKEN_ENCRYPTION_KEY;
  if (!clientId || !clientSecret || !encryptionKey) {
    return NextResponse.json(
      { error: "OAuth token exchange or encryption key not configured (OD-06)." },
      { status: 503 }
    );
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const redirectUri = `${appUrl}/api/integrations/oauth/callback?provider=${provider}`;
  const tokenUrl =
    provider === "gmail"
      ? "https://oauth2.googleapis.com/token"
      : "https://login.microsoftonline.com/common/oauth2/v2.0/token";

  const tokenRes = await fetch(tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenRes.ok) {
    return NextResponse.json({ error: "OAuth token exchange failed." }, { status: 502 });
  }

  const tokenJson = (await tokenRes.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
  };
  if (!tokenJson.access_token) {
    return NextResponse.json({ error: "Missing access token from provider." }, { status: 502 });
  }

  const encAccess = encryptOAuthToken(tokenJson.access_token, encryptionKey);
  const encRefresh = encryptOAuthToken(
    tokenJson.refresh_token ?? tokenJson.access_token,
    encryptionKey
  );
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase.from("email_accounts").upsert(
    {
      owner_user_id: auth.user.id,
      provider,
      email_address: auth.user.email,
      encrypted_access_token: encAccess,
      encrypted_refresh_token: encRefresh,
      status: "Connected",
      token_expires_at: tokenJson.expires_in
        ? new Date(Date.now() + tokenJson.expires_in * 1000).toISOString()
        : null,
    },
    { onConflict: "owner_user_id,email_address" }
  );

  if (error) {
    return NextResponse.json({ error: "Failed to persist encrypted OAuth connection." }, { status: 500 });
  }

  await recordAuditEvent({
    actorUserId: auth.user.id,
    action: "email_mailbox.oauth_connect",
    module: "email_mailbox",
    status: "allowed",
    metadata: { provider },
  });

  const res = NextResponse.redirect(new URL("/settings/integrations?oauth=connected", appUrl));
  res.cookies.delete("thrive_oauth_state");
  return res;
}

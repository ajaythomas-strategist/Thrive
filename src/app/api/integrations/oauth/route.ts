import crypto from "crypto";
import { NextResponse } from "next/server";
import { authorizeApiRequest } from "@/lib/auth/session";

export async function GET(request: Request) {
  const auth = await authorizeApiRequest("email_mailbox", "view");
  if ("response" in auth) return auth.response;

  const { searchParams } = new URL(request.url);
  const provider = searchParams.get("provider");

  if (provider !== "gmail" && provider !== "outlook") {
    return NextResponse.json({ error: "Unsupported OAuth provider." }, { status: 400 });
  }

  const clientId =
    provider === "gmail"
      ? process.env.GOOGLE_OAUTH_CLIENT_ID
      : process.env.MICROSOFT_OAUTH_CLIENT_ID;

  if (!clientId) {
    return NextResponse.json(
      { error: `${provider} OAuth is awaiting owner client credentials (OD-06).` },
      { status: 503 }
    );
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const redirectUri = `${appUrl}/api/integrations/oauth/callback?provider=${provider}`;
  const state = crypto.randomBytes(16).toString("hex");

  const authUrl =
    provider === "gmail"
      ? `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent("https://www.googleapis.com/auth/gmail.send https://www.googleapis.com/auth/gmail.readonly")}&access_type=offline&state=${state}`
      : `https://login.microsoftonline.com/common/oauth2/v2.0/authorize?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent("offline_access Mail.Read Mail.Send")}&state=${state}`;

  const response = NextResponse.json({ authUrl, state });
  response.cookies.set("thrive_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return response;
}

export interface OutboundEmailPayload {
  fromEmail: string;
  toEmail: string;
  subject: string;
  bodyText: string;
  bodyHtml?: string;
}

export interface ProviderSendResult {
  ok: boolean;
  providerMessageId?: string;
  rateLimited?: boolean;
  statusCode: number;
  error?: string;
}

export interface RefreshTokenResult {
  ok: boolean;
  accessToken?: string;
  expiresIn?: number;
  statusCode: number;
  error?: string;
}

function toBase64Url(input: string): string {
  return Buffer.from(input, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

export async function refreshOAuthAccessToken(
  provider: "gmail" | "outlook",
  refreshToken: string
): Promise<RefreshTokenResult> {
  const clientId =
    provider === "gmail"
      ? process.env.GOOGLE_OAUTH_CLIENT_ID
      : process.env.MICROSOFT_OAUTH_CLIENT_ID;
  const clientSecret =
    provider === "gmail"
      ? process.env.GOOGLE_OAUTH_CLIENT_SECRET
      : process.env.MICROSOFT_OAUTH_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return { ok: false, statusCode: 503, error: "OAuth client credentials not configured." };
  }

  const tokenUrl =
    provider === "gmail"
      ? "https://oauth2.googleapis.com/token"
      : "https://login.microsoftonline.com/common/oauth2/v2.0/token";

  const res = await fetch(tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });

  if (!res.ok) {
    return { ok: false, statusCode: res.status, error: "OAuth token refresh failed." };
  }

  const json = (await res.json().catch(() => null)) as {
    access_token?: string;
    expires_in?: number;
  } | null;

  if (!json?.access_token) {
    return { ok: false, statusCode: 502, error: "Missing access token in refresh response." };
  }

  return {
    ok: true,
    accessToken: json.access_token,
    expiresIn: json.expires_in,
    statusCode: 200,
  };
}

export async function sendGmailMessage(
  accessToken: string,
  payload: OutboundEmailPayload
): Promise<ProviderSendResult> {
  const contentType = payload.bodyHtml
    ? "Content-Type: text/html; charset=UTF-8"
    : "Content-Type: text/plain; charset=UTF-8";
  const bodyContent = payload.bodyHtml ?? payload.bodyText;
  const rawMime = [
    `From: ${payload.fromEmail}`,
    `To: ${payload.toEmail}`,
    `Subject: ${payload.subject.replace(/[\r\n]+/g, " ")}`,
    "MIME-Version: 1.0",
    contentType,
    "",
    bodyContent,
  ].join("\r\n");

  const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ raw: toBase64Url(rawMime) }),
  });

  if (res.status === 429) {
    return { ok: false, rateLimited: true, statusCode: 429, error: "Gmail API rate limit reached." };
  }
  if (!res.ok) {
    return { ok: false, statusCode: res.status, error: `Gmail API send failed (${res.status}).` };
  }

  const json = (await res.json().catch(() => null)) as { id?: string } | null;
  return {
    ok: true,
    statusCode: 200,
    providerMessageId: json?.id ?? `gmail-${Date.now()}`,
  };
}

export async function sendOutlookMessage(
  accessToken: string,
  payload: OutboundEmailPayload
): Promise<ProviderSendResult> {
  const res = await fetch("https://graph.microsoft.com/v1.0/me/sendMail", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: {
        subject: payload.subject.replace(/[\r\n]+/g, " "),
        body: payload.bodyHtml
          ? { contentType: "HTML", content: payload.bodyHtml }
          : { contentType: "Text", content: payload.bodyText },
        toRecipients: [{ emailAddress: { address: payload.toEmail } }],
      },
      saveToSentItems: true,
    }),
  });

  if (res.status === 429) {
    return {
      ok: false,
      rateLimited: true,
      statusCode: 429,
      error: "Microsoft Graph API rate limit reached.",
    };
  }
  if (!res.ok) {
    return {
      ok: false,
      statusCode: res.status,
      error: `Microsoft Graph sendMail failed (${res.status}).`,
    };
  }

  return {
    ok: true,
    statusCode: 202,
    providerMessageId: `outlook-${Date.now()}`,
  };
}

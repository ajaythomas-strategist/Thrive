import { describe, expect, it, vi, beforeEach } from "vitest";
import { GET as healthGet } from "@/app/api/health/route";
import { POST as loginPost } from "@/app/api/auth/login/route";
import { POST as bootstrapPost } from "@/app/api/auth/bootstrap-admin/route";
import { GET as meGet } from "@/app/api/thrive/me/route";
import { GET as adminUsersGet } from "@/app/api/thrive/admin/users/route";
import { POST as publicFormPost } from "@/app/api/public/forms/[slug]/route";
import { GET as unsubscribeGet } from "@/app/api/public/unsubscribe/route";
import { POST as tgWebhookPost } from "@/app/api/webhooks/telegram/route";
import { GET as oauthStartGet } from "@/app/api/integrations/oauth/route";
import { GET as oauthCallbackGet } from "@/app/api/integrations/oauth/callback/route";
import { GET as publicPageGet } from "@/app/api/public/pages/[slug]/route";

describe("M1 BFF API Route Guards (Mocked / Unconfigured Env)", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "");
    vi.stubEnv("SUPABASE_SECRET_KEY", "");
    vi.stubEnv("INITIAL_SUPER_ADMIN_EMAIL", "");
  });

  it("GET /api/health returns 200 ok without exposing secrets", async () => {
    const res = await healthGet();
    expect(res.status).toBe(200);
    const body = (await res.json()) as { status: string; supabaseConfigured: boolean };
    expect(body.status).toBe("ok");
    expect(body.supabaseConfigured).toBe(false);
  });

  it("POST /api/auth/login returns 503 when Supabase is not configured", async () => {
    const req = new Request("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "a@b.com", password: "StrongPassword123!" }),
    });
    const res = await loginPost(req);
    expect(res.status).toBe(503);
  });

  it("POST /api/auth/bootstrap-admin returns 503 when INITIAL_SUPER_ADMIN_EMAIL is empty", async () => {
    const res = await bootstrapPost();
    expect(res.status).toBe(503);
  });

  it("GET /api/thrive/me returns 401 when unauthenticated", async () => {
    const res = await meGet();
    expect(res.status).toBe(401);
  });

  it("GET /api/thrive/admin/users returns 401 when unauthenticated", async () => {
    const res = await adminUsersGet();
    expect(res.status).toBe(401);
  });

  it("POST /api/public/forms/[slug] rejects invalid payload and swallows honeypot spam opaquely", async () => {
    const badReq = new Request("http://localhost:3000/api/public/forms/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: "A" }),
    });
    const ctx = { params: Promise.resolve({ slug: "test" }) };
    expect((await publicFormPost(badReq, ctx)).status).toBe(400);

    const botReq = new Request("http://localhost:3000/api/public/forms/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Bot User",
        consentEnquiry: true,
        honeypot: "http://spam.example",
      }),
    });
    const botRes = await publicFormPost(botReq, ctx);
    expect(botRes.status).toBe(200);
  });

  it("GET /api/public/unsubscribe validates token length and returns 503 when secret key missing", async () => {
    const badRes = await unsubscribeGet(new Request("http://localhost:3000/api/public/unsubscribe?token=short"));
    expect(badRes.status).toBe(400);

    const unconfiguredRes = await unsubscribeGet(
      new Request("http://localhost:3000/api/public/unsubscribe?token=valid_signed_token_12345&email=user@example.com")
    );
    expect(unconfiguredRes.status).toBe(503);
  });

  it("POST /api/webhooks/telegram verifies secret token header", async () => {
    vi.stubEnv("TELEGRAM_WEBHOOK_SECRET", "my-secret-token");
    const badReq = new Request("http://localhost:3000/api/webhooks/telegram", {
      method: "POST",
      headers: { "x-telegram-bot-api-secret-token": "wrong-secret" },
    });
    expect((await tgWebhookPost(badReq)).status).toBe(403);

    const okReq = new Request("http://localhost:3000/api/webhooks/telegram", {
      method: "POST",
      headers: {
        "x-telegram-bot-api-secret-token": "my-secret-token",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ update_id: 12345 }),
    });
    expect((await tgWebhookPost(okReq)).status).toBe(200);
  });

  it("GET /api/integrations/oauth and callback return 401 when unauthenticated", async () => {
    const startRes = await oauthStartGet(new Request("http://localhost:3000/api/integrations/oauth?provider=gmail"));
    expect(startRes.status).toBe(401);

    const cbRes = await oauthCallbackGet(new Request("http://localhost:3000/api/integrations/oauth/callback?provider=gmail&code=x&state=y"));
    expect(cbRes.status).toBe(401);
  });

  it("GET /api/public/pages/[slug] validates slug and fails closed 503 when secret key missing", async () => {
    const badSlug = await publicPageGet(new Request("http://localhost:3000/api/public/pages/INVALID!"), {
      params: Promise.resolve({ slug: "INVALID!" }),
    });
    expect(badSlug.status).toBe(400);

    const unconfigured = await publicPageGet(new Request("http://localhost:3000/api/public/pages/campus-2026"), {
      params: Promise.resolve({ slug: "campus-2026" }),
    });
    expect(unconfigured.status).toBe(503);
  });
});

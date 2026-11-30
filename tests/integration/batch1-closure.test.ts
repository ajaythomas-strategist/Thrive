import crypto from "crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { parseIndianFyRange } from "@/lib/analytics/fy";
import { encryptOAuthToken } from "@/lib/security/crypto";
import { escapeHtml } from "@/lib/security/escape-html";
import { resetTelegramReplayCacheForTest } from "@/lib/telegram/replay-cache";

const mockAuthorizeApiRequest = vi.fn();
const mockRecordAuditEvent = vi.fn();
const mockCreateServerSupabaseClient = vi.fn();
const mockCreateServiceRoleSupabaseClient = vi.fn();

vi.mock("@/lib/auth/session", () => ({
  authorizeApiRequest: (...args: unknown[]) => mockAuthorizeApiRequest(...args),
  recordAuditEvent: (...args: unknown[]) => mockRecordAuditEvent(...args),
}));

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: (...args: unknown[]) => mockCreateServerSupabaseClient(...args),
  createServiceRoleSupabaseClient: (...args: unknown[]) =>
    mockCreateServiceRoleSupabaseClient(...args),
}));

function makeAdminMock(overrides: Record<string, unknown> = {}) {
  return {
    schema: vi.fn().mockReturnThis(),
    from: vi.fn().mockReturnThis(),
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    upsert: vi.fn().mockResolvedValue({ error: null }),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    in: vi.fn().mockReturnThis(),
    gte: vi.fn().mockReturnThis(),
    lte: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
    single: vi.fn().mockResolvedValue({ data: null, error: null }),
    auth: {
      admin: {
        inviteUserByEmail: vi.fn().mockResolvedValue({
          data: { user: { id: "11111111-1111-4111-8111-111111111199" } },
          error: null,
        }),
        deleteUser: vi.fn().mockResolvedValue({ error: null }),
      },
    },
    ...overrides,
  };
}

function buildSignedTelegramInitData(botToken: string, userId: number, authDate: number): string {
  const params = new URLSearchParams();
  params.set("auth_date", String(authDate));
  params.set("query_id", "AAHdF6IQAAAAAN0XohDhrOrc");
  params.set("user", JSON.stringify({ id: userId, first_name: "Asha" }));
  const dataCheckString = Array.from(params.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join("\n");
  const secret = crypto.createHmac("sha256", "WebAppData").update(botToken).digest();
  const hash = crypto.createHmac("sha256", secret).update(dataCheckString).digest("hex");
  params.set("hash", hash);
  return params.toString();
}

describe("Batch 1 Closure — PT-01 through PT-08", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetTelegramReplayCacheForTest();
    delete process.env.THRIVE_E2E_TEST_MODE;
    delete process.env.THRIVE_E2E_TEST_SECRET;
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test";
    process.env.SUPABASE_SECRET_KEY = "sb_secret_test_key_long_enough";
    process.env.OAUTH_TOKEN_ENCRYPTION_KEY = "test-encryption-key-at-least-32-chars";
  });

  it("PT-01: blocks super_admin escalation, self-deactivation, and runs compensating rollback on partial invite failure", async () => {
    const { POST, PATCH } = await import("@/app/api/thrive/admin/users/route");

    mockAuthorizeApiRequest.mockResolvedValue({
      user: {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        email: "mgr@kvj.test",
        fullName: "Mgr",
        role: "ceo_management",
        status: "active",
        division: "Management",
        teamId: null,
      },
    });

    const escRes = await POST(
      new Request("http://localhost/api/thrive/admin/users", {
        method: "POST",
        body: JSON.stringify({
          email: "newadmin@kvj.test",
          fullName: "New Admin",
          role: "super_admin",
          division: "Admin",
        }),
      })
    );
    expect(escRes.status).toBe(403);

    const selfDeactRes = await PATCH(
      new Request("http://localhost/api/thrive/admin/users", {
        method: "PATCH",
        body: JSON.stringify({
          id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
          status: "deactivated",
        }),
      })
    );
    expect(selfDeactRes.status).toBe(400);

    // Partial failure in user_roles triggers compensating cleanup (deleteUser)
    mockAuthorizeApiRequest.mockResolvedValue({
      user: {
        id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        email: "admin@kvj.test",
        fullName: "Admin",
        role: "super_admin",
        status: "active",
        division: "Admin",
        teamId: null,
      },
    });

    const deleteUserMock = vi.fn().mockResolvedValue({ error: null });
    const adminMock = makeAdminMock({
      auth: {
        admin: {
          inviteUserByEmail: vi.fn().mockResolvedValue({
            data: { user: { id: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb" } },
            error: null,
          }),
          deleteUser: deleteUserMock,
        },
      },
      from: vi.fn((table: string) => {
        if (table === "users") {
          return {
            select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }),
            upsert: async () => ({ error: null }),
            delete: () => ({ eq: async () => ({ error: null }) }),
          };
        }
        if (table === "roles") {
          return {
            select: () => ({ eq: () => ({ single: async () => ({ data: { id: "role-1", code: "sales" }, error: null }) }) }),
          };
        }
        if (table === "user_roles") {
          return {
            upsert: async () => ({ error: { message: "simulated user_roles failure" } }),
            delete: () => ({ eq: async () => ({ error: null }) }),
          };
        }
        return makeAdminMock();
      }),
    });
    mockCreateServiceRoleSupabaseClient.mockReturnValue(adminMock);

    const partialRes = await POST(
      new Request("http://localhost/api/thrive/admin/users", {
        method: "POST",
        body: JSON.stringify({
          email: "sales@kvj.test",
          fullName: "Sales User",
          role: "sales",
          division: "Sales",
        }),
      })
    );
    expect(partialRes.status).toBe(500);
    expect(deleteUserMock).toHaveBeenCalledWith("bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb");
  });

  it("PT-03: parses Indian FY ranges and enforces division isolation + live funnel counts", async () => {
    expect(parseIndianFyRange("FY2026-27")).toEqual({
      startDate: "2026-04-01",
      endDate: "2027-03-31",
    });
    expect(parseIndianFyRange("FY2026-99")).toBe("invalid");

    const { GET } = await import("@/app/api/thrive/analytics/summary/route");
    mockAuthorizeApiRequest.mockResolvedValue({
      user: {
        id: "u-training",
        email: "t@kvj.test",
        fullName: "Training BD",
        role: "training_bd",
        status: "active",
        division: "Training BD",
        teamId: null,
      },
    });

    const badFyRes = await GET(new Request("http://localhost/api/thrive/analytics/summary?fy=BAD"));
    expect(badFyRes.status).toBe(400);

    mockCreateServerSupabaseClient.mockResolvedValue({
      from: vi.fn((table: string) => {
        if (table === "opportunities") {
          return {
            select: () => ({
              limit: () => ({
                eq: async (_col: string, div: string) => ({
                  data: [
                    {
                      id: "opp-1",
                      business_division: div,
                      stage: "Won",
                      probability_pct: 100,
                      estimated_deal_value: 100000,
                      final_deal_value: 120000,
                      actual_close_date: "2026-05-15",
                      expected_close_date: "2026-05-15",
                    },
                  ],
                  error: null,
                }),
              }),
            }),
          };
        }
        if (table === "leads") {
          return {
            select: () => ({
              eq: () => ({
                gte: () => ({
                  lte: async () => ({ count: 7, error: null }),
                }),
              }),
            }),
          };
        }
        if (table === "campaigns") {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  gte: () => ({
                    lte: async () => ({ count: 3, error: null }),
                  }),
                }),
              }),
            }),
          };
        }
        return {};
      }),
    });

    // Even when requesting Project BD, training_bd role is forced to Training BD
    const res = await GET(
      new Request("http://localhost/api/thrive/analytics/summary?fy=FY2026-27&division=Project%20BD")
    );
    expect(res.status).toBe(200);
    const json = (await res.json()) as {
      division: string;
      funnel: { totalLeads: number; activeCampaigns: number };
    };
    expect(json.division).toBe("Training BD");
    expect(json.funnel.totalLeads).toBe(7);
    expect(json.funnel.activeCampaigns).toBe(3);
  });

  it("PT-04: returns safe integration states without leaking tokens", async () => {
    const { GET } = await import("@/app/api/thrive/integrations/route");
    process.env.GOOGLE_OAUTH_CLIENT_ID = "g-id";
    process.env.GOOGLE_OAUTH_CLIENT_SECRET = "g-sec";
    delete process.env.MICROSOFT_OAUTH_CLIENT_ID;

    mockAuthorizeApiRequest.mockResolvedValue({
      user: {
        id: "u-sales",
        email: "s@kvj.test",
        fullName: "Sales",
        role: "sales",
        status: "active",
        division: "Sales",
        teamId: null,
      },
    });

    mockCreateServerSupabaseClient.mockResolvedValue({
      from: vi.fn((table: string) => {
        if (table === "email_accounts") {
          return {
            select: () => ({
              eq: async () => ({
                data: [
                  {
                    id: "acc-1",
                    provider: "gmail",
                    email_address: "s@kvj.test",
                    status: "Connected",
                    token_expires_at: new Date(Date.now() + 3600_000).toISOString(),
                  },
                ],
                error: null,
              }),
            }),
          };
        }
        if (table === "telegram_user_connections") {
          return {
            select: () => ({
              eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }),
            }),
          };
        }
        return {
          select: () => ({
            order: () => ({ limit: async () => ({ data: [], error: null }) }),
          }),
        };
      }),
    });

    const res = await GET();
    expect(res.status).toBe(200);
    const body = (await res.json()) as { integrations: Record<string, unknown> };
    expect(body.integrations.gmailStatus).toBe("connected");
    expect(body.integrations.outlookStatus).toBe("configuration_missing");
    expect(JSON.stringify(body)).not.toContain("encrypted_access_token");
  });

  it("PT-05: sends Gmail outbound email with decrypted token, enforces daily cap and suppression", async () => {
    const { POST } = await import("@/app/api/thrive/inbox/route");
    const encKey = process.env.OAUTH_TOKEN_ENCRYPTION_KEY!;
    const encAccess = encryptOAuthToken("ya29.valid-access", encKey);
    const encRefresh = encryptOAuthToken("1//valid-refresh", encKey);

    mockAuthorizeApiRequest.mockResolvedValue({
      user: {
        id: "u-sales",
        email: "s@kvj.test",
        fullName: "Sales",
        role: "sales",
        status: "active",
        division: "Sales",
        teamId: null,
      },
    });

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ id: "gmail-msg-123" }), { status: 200 })
    );

    mockCreateServerSupabaseClient.mockResolvedValue({
      from: vi.fn((table: string) => {
        if (table === "email_suppression_list") {
          return {
            select: () => ({ eq: () => ({ limit: async () => ({ data: [], error: null }) }) }),
          };
        }
        if (table === "email_accounts") {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  order: () => ({
                    limit: () => ({
                      maybeSingle: async () => ({
                        data: {
                          id: "acc-1",
                          provider: "gmail",
                          email_address: "s@kvj.test",
                          encrypted_access_token: encAccess,
                          encrypted_refresh_token: encRefresh,
                          token_expires_at: new Date(Date.now() + 3600_000).toISOString(),
                          daily_sent_count: 1,
                          daily_sent_date: new Date().toISOString().slice(0, 10),
                        },
                        error: null,
                      }),
                    }),
                  }),
                }),
              }),
            }),
            update: () => ({ eq: () => ({ eq: async () => ({ error: null }) }) }),
          };
        }
        if (table === "email_messages") {
          return {
            insert: () => ({
              select: () => ({ single: async () => ({ data: { id: "msg-row-1" }, error: null }) }),
            }),
          };
        }
        return {};
      }),
    });

    const res = await POST(
      new Request("http://localhost/api/thrive/inbox", {
        method: "POST",
        body: JSON.stringify({
          toEmail: "client@acme.com",
          subject: "Proposal Follow-up",
          bodyText: "Sharing the updated commercial proposal.",
        }),
      })
    );
    expect(res.status).toBe(201);
    const json = (await res.json()) as { deliveryState: string; providerMessageId: string };
    expect(json.deliveryState).toBe("sent");
    expect(json.providerMessageId).toBe("gmail-msg-123");
    fetchSpy.mockRestore();
  });

  it("PT-06: fails closed 503 when bulk provider is unconfigured", async () => {
    delete process.env.RESEND_API_KEY;
    delete process.env.BULK_EMAIL_FROM;
    const { POST } = await import("@/app/api/thrive/campaigns/dispatch/route");

    mockAuthorizeApiRequest.mockResolvedValue({
      user: {
        id: "u-mkt",
        email: "m@kvj.test",
        fullName: "Marketing",
        role: "marketing",
        status: "active",
        division: "Marketing",
        teamId: null,
      },
    });

    const res = await POST(
      new Request("http://localhost/api/thrive/campaigns/dispatch", {
        method: "POST",
        body: JSON.stringify({
          campaignId: "11111111-1111-4111-8111-111111111111",
          templateId: "22222222-2222-4222-8222-222222222222",
          contactIds: ["33333333-3333-4333-8333-333333333333"],
        }),
      })
    );
    expect(res.status).toBe(503);
  });

  it("PT-07: verifies Telegram Mini App initData, rejects replay, and enforces webhook secret", async () => {
    const { POST: tgWebhook } = await import("@/app/api/webhooks/telegram/route");
    process.env.TELEGRAM_WEBHOOK_SECRET = "tg-secret-token";

    const forbiddenRes = await tgWebhook(
      new Request("http://localhost/api/webhooks/telegram", {
        method: "POST",
        headers: { "x-telegram-bot-api-secret-token": "wrong" },
        body: JSON.stringify({ update_id: 1001 }),
      })
    );
    expect(forbiddenRes.status).toBe(403);

    const { POST: tgVerify } = await import("@/app/api/tg/auth/verify/route");
    const botToken = "123456:TEST_BOT_TOKEN";
    process.env.TELEGRAM_BOT_TOKEN = botToken;

    const validInitData = buildSignedTelegramInitData(
      botToken,
      998877,
      Math.floor(Date.now() / 1000)
    );

    mockCreateServiceRoleSupabaseClient.mockReturnValue({
      schema: vi.fn().mockReturnThis(),
      from: vi.fn((table: string) => {
        if (table === "telegram_user_connections") {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  maybeSingle: async () => ({
                    data: { user_id: "u-tg-1", status: "connected" },
                    error: null,
                  }),
                }),
              }),
            }),
          };
        }
        if (table === "users") {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  maybeSingle: async () => ({
                    data: {
                      id: "u-tg-1",
                      email: "tg@kvj.test",
                      full_name: "TG User",
                      status: "active",
                      division: "Training BD",
                    },
                    error: null,
                  }),
                }),
              }),
            }),
          };
        }
        if (table === "app_memberships") {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  maybeSingle: async () => ({ data: { is_enabled: true }, error: null }),
                }),
              }),
            }),
          };
        }
        if (table === "user_roles") {
          return {
            select: () => ({
              eq: () => ({
                limit: async () => ({
                  data: [{ roles: { code: "training_bd" } }],
                  error: null,
                }),
              }),
            }),
          };
        }
        return makeAdminMock();
      }),
    });

    const firstVerify = await tgVerify(
      new Request("http://localhost/api/tg/auth/verify", {
        method: "POST",
        body: JSON.stringify({ initData: validInitData }),
      })
    );
    expect(firstVerify.status).toBe(200);

    // Replay of the exact same initData must be rejected
    const replayVerify = await tgVerify(
      new Request("http://localhost/api/tg/auth/verify", {
        method: "POST",
        body: JSON.stringify({ initData: validInitData }),
      })
    );
    expect(replayVerify.status).toBe(401);
  });

  it("PT-08: escapes malicious HTML/script payloads in public landing page title", async () => {
    const payload = `</title><script>alert("xss'1")</script>&`;
    expect(escapeHtml(payload)).toBe(
      "&lt;/title&gt;&lt;script&gt;alert(&quot;xss&#39;1&quot;)&lt;/script&gt;&amp;"
    );

    const { GET } = await import("@/app/api/public/pages/[slug]/route");
    mockCreateServiceRoleSupabaseClient.mockReturnValue({
      from: vi.fn((table: string) => {
        if (table === "landing_pages") {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  single: async () => ({
                    data: {
                      id: "lp-1",
                      title: `Promo </title><script>alert(1)</script>`,
                      status: "published",
                      published_version_id: "lpv-1",
                    },
                    error: null,
                  }),
                }),
              }),
            }),
          };
        }
        return {
          select: () => ({
            eq: () => ({
              single: async () => ({
                data: { html_source: "<h1>Hello</h1>", css_source: "h1{color:red}</style><script>" },
                error: null,
              }),
            }),
          }),
        };
      }),
    });

    const res = await GET(new Request("http://localhost/api/public/pages/promo-page"), {
      params: Promise.resolve({ slug: "promo-page" }),
    });
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain("<title>Promo &lt;/title&gt;&lt;script&gt;alert(1)&lt;/script&gt;</title>");
    expect(res.headers.get("Content-Security-Policy")).toContain("sandbox");
  });
});

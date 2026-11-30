import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApiRequest } from "@/lib/auth/session";
import { isE2ETestAuthEnabled } from "@/lib/auth/test-auth";
import { getMockStore } from "@/lib/data/mock-repo";

const updateIntegrationsSchema = z.object({
  telegramNotificationsEnabled: z.boolean().optional(),
  whatsappDefaultPrefix: z.string().trim().min(2).max(6).optional(),
  addSuppressionEmail: z.string().trim().email().optional(),
});

export async function GET() {
  const auth = await authorizeApiRequest("dashboard", "view");
  if ("response" in auth) return auth.response;

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    return NextResponse.json({
      integrations: store.integrations,
      suppressionList: store.suppressionList,
      repository: "mocked",
    });
  }

  return NextResponse.json({
    integrations: {
      gmailConnected: false,
      outlookConnected: false,
      telegramBotConnected: Boolean(process.env.TELEGRAM_BOT_TOKEN),
      telegramNotificationsEnabled: true,
      whatsappDefaultPrefix: "+91",
      dailyEmailCap: 50,
    },
    suppressionList: [],
  });
}

export async function PATCH(request: Request) {
  const auth = await authorizeApiRequest("dashboard", "view");
  if ("response" in auth) return auth.response;

  const parsed = updateIntegrationsSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Validation failed." }, { status: 400 });

  if (isE2ETestAuthEnabled()) {
    const store = getMockStore();
    if (parsed.data.telegramNotificationsEnabled !== undefined) {
      store.integrations.telegramNotificationsEnabled = parsed.data.telegramNotificationsEnabled;
    }
    if (parsed.data.whatsappDefaultPrefix) {
      store.integrations.whatsappDefaultPrefix = parsed.data.whatsappDefaultPrefix;
    }
    if (parsed.data.addSuppressionEmail) {
      const email = parsed.data.addSuppressionEmail.toLowerCase();
      if (!store.suppressionList.some((s) => s.email === email)) {
        store.suppressionList.unshift({
          email,
          reason: "manual_admin",
          created_at: new Date().toISOString(),
        });
      }
    }
    return NextResponse.json({ ok: true, integrations: store.integrations });
  }

  return NextResponse.json({ error: "Integration settings require hosted DB configuration." }, { status: 503 });
}

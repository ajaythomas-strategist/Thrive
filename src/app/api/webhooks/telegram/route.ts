import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";

const telegramUpdateSchema = z.object({
  update_id: z.number().int(),
  message: z.record(z.unknown()).optional(),
  callback_query: z.record(z.unknown()).optional(),
});

export async function POST(request: Request) {
  const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET ?? "";
  if (!expectedSecret) {
    return NextResponse.json({ error: "Telegram webhook not configured." }, { status: 503 });
  }

  const provided = request.headers.get("x-telegram-bot-api-secret-token") ?? "";
  const expectedBuf = Buffer.from(expectedSecret);
  const providedBuf = Buffer.from(provided);

  if (
    expectedBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, providedBuf)
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const parsed = telegramUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid Telegram webhook payload." }, { status: 400 });
  }

  return NextResponse.json({ ok: true, updateId: parsed.data.update_id });
}

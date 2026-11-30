import { NextResponse } from "next/server";
import { verifyTelegramInitData } from "@/lib/telegram/init-data";

export async function POST(request: Request) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN ?? "";
  if (!botToken) {
    return NextResponse.json({ error: "Telegram bot is not configured." }, { status: 503 });
  }

  const body = (await request.json().catch(() => null)) as { initData?: string } | null;
  if (!body?.initData) {
    return NextResponse.json({ error: "Missing initData." }, { status: 400 });
  }

  const verification = verifyTelegramInitData(body.initData, botToken);
  if (!verification.valid) {
    return NextResponse.json({ error: "Invalid or expired Telegram initData." }, { status: 401 });
  }

  return NextResponse.json({ ok: true, telegramUserId: verification.telegramUserId });
}

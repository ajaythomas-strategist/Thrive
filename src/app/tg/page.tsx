import React from "react";
import { Smartphone } from "lucide-react";

export default function TelegramMiniAppPage() {
  return (
    <div className="mx-auto min-h-screen max-w-md bg-slate-50 p-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2 text-blue-900">
          <Smartphone className="h-5 w-5" />
          <h1 className="text-base font-semibold">THRIVE Mobile Companion</h1>
        </div>
        <p className="mt-2 text-xs text-slate-600">
          Authenticates via Telegram WebApp <code>initData</code> HMAC verification (<code>POST /api/tg/auth/verify</code>) linked 1:1 to your active THRIVE account.
        </p>
      </div>
    </div>
  );
}

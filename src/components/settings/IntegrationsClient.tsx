"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ErrorState, LoadingState } from "@/components/ui/StateCards";

interface IntegrationSettings {
  gmailConnected: boolean;
  outlookConnected: boolean;
  telegramBotConnected: boolean;
  telegramNotificationsEnabled: boolean;
  whatsappDefaultPrefix: string;
  dailyEmailCap: number;
}

interface SuppressionRow {
  email: string;
  reason: string;
}

export function IntegrationsClient() {
  const [settings, setSettings] = useState<IntegrationSettings | null>(null);
  const [suppression, setSuppression] = useState<SuppressionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [suppEmail, setSuppEmail] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/thrive/integrations");
      const json = (await res.json()) as {
        integrations?: IntegrationSettings;
        suppressionList?: SuppressionRow[];
        error?: string;
      };
      if (!res.ok) {
        setError(json.error ?? "Failed to load integration settings.");
        return;
      }
      setSettings(json.integrations ?? null);
      setSuppression(json.suppressionList ?? []);
    } catch {
      setError("Network error while loading integrations.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleToggleTelegram() {
    if (!settings) return;
    const res = await fetch("/api/thrive/integrations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        telegramNotificationsEnabled: !settings.telegramNotificationsEnabled,
      }),
    });
    if (res.ok) {
      setSuccess("Telegram notification preference updated.");
      await loadData();
    }
  }

  async function handleAddSuppression(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/thrive/integrations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ addSuppressionEmail: suppEmail }),
    });
    if (res.ok) {
      setSuppEmail("");
      setSuccess("Email added to suppression list.");
      await loadData();
    }
  }

  if (loading) return <LoadingState label="Loading integrations..." />;
  if (error) return <ErrorState title="Integrations Error" message={error} />;
  if (!settings) return null;

  return (
    <div className="space-y-4">
      {success ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-900">
          {success}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs">
          <p className="font-semibold text-slate-900">Gmail / Outlook 1:1 OAuth</p>
          <p className="mt-1 text-slate-500">
            Gmail: {settings.gmailConnected ? "Connected" : "Awaiting OD-06 OAuth"} • Outlook:{" "}
            {settings.outlookConnected ? "Connected" : "Awaiting OD-06 OAuth"}
          </p>
          <p className="mt-2 text-[11px] text-slate-600">Daily Safety Cap: {settings.dailyEmailCap} emails/user/day</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs">
          <p className="font-semibold text-slate-900">Telegram Personal Notifications</p>
          <p className="mt-1 text-slate-500">
            Bot: {settings.telegramBotConnected ? "Connected" : "Awaiting @BotFather token (OD-07)"}
          </p>
          <button
            type="button"
            onClick={() => void handleToggleTelegram()}
            className="mt-2 rounded border border-slate-300 px-3 py-1 text-[11px] font-medium"
          >
            Notifications: {settings.telegramNotificationsEnabled ? "Enabled" : "Muted"}
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs">
          <p className="font-semibold text-slate-900">WhatsApp Click-to-Chat</p>
          <p className="mt-1 text-slate-500">Zero-cost wa.me launcher • Default Prefix: {settings.whatsappDefaultPrefix}</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs">
        <h3 className="mb-2 text-sm font-semibold text-slate-900">
          Email Consent &amp; Suppression List ({suppression.length})
        </h3>
        <form onSubmit={handleAddSuppression} className="mb-3 flex gap-2">
          <input
            type="email"
            required
            placeholder="Add email to suppress..."
            value={suppEmail}
            onChange={(e) => setSuppEmail(e.target.value)}
            className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
          />
          <button type="submit" className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white">
            + Suppress Email
          </button>
        </form>
        <ul className="space-y-1">
          {suppression.map((s) => (
            <li key={s.email} className="flex justify-between rounded bg-slate-50 px-3 py-1.5">
              <span>{s.email}</span>
              <span className="text-slate-500">{s.reason}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

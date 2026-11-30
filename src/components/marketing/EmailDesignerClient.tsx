"use client";

import React, { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/StateCards";

interface TemplateRow {
  id: string;
  name: string;
  subject: string;
  mjml_source: string;
  compiled_html: string;
}

export function EmailDesignerClient() {
  const [templates, setTemplates] = useState<TemplateRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [mjmlSource, setMjmlSource] = useState(
    `<mjml><mj-body><mj-section><mj-column><mj-text>Hello from KVJ Analytics THRIVE</mj-text></mj-column></mj-section></mj-body></mjml>`
  );
  const [compiledHtml, setCompiledHtml] = useState(
    `<div style="font-family:sans-serif;padding:24px;"><h2>Hello from KVJ Analytics THRIVE</h2><p>Applied data analytics &amp; BI programmes.</p></div>`
  );

  const loadTemplates = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/thrive/email-templates");
      const json = (await res.json()) as { data?: TemplateRow[]; error?: string };
      if (!res.ok) {
        setError(json.error ?? "Failed to load templates.");
        return;
      }
      setTemplates(json.data ?? []);
    } catch {
      setError("Network error while loading templates.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTemplates();
  }, [loadTemplates]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const res = await fetch("/api/thrive/email-templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, subject, mjmlSource, compiledHtml }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(json.error ?? "Failed to save email template.");
      return;
    }
    setName("");
    setSubject("");
    setSuccess("Email template saved (sanitised HTML stored).");
    await loadTemplates();
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSave} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:grid-cols-2">
        <div className="space-y-2">
          <input
            type="text"
            required
            placeholder="Template Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            placeholder="Email Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <label className="block text-[11px] font-medium text-slate-600">MJML Source</label>
          <textarea
            rows={4}
            value={mjmlSource}
            onChange={(e) => setMjmlSource(e.target.value)}
            className="w-full rounded-lg border border-slate-300 p-2 font-mono text-xs"
          />
          <label className="block text-[11px] font-medium text-slate-600">Compiled HTML</label>
          <textarea
            rows={4}
            value={compiledHtml}
            onChange={(e) => setCompiledHtml(e.target.value)}
            className="w-full rounded-lg border border-slate-300 p-2 font-mono text-xs"
          />
          <button type="submit" className="rounded-lg bg-blue-900 px-4 py-2 text-xs font-medium text-white">
            Save Email Template
          </button>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
          <p className="mb-2 text-xs font-semibold text-slate-700">Sandboxed Live Preview</p>
          <iframe
            title="Email Template Preview"
            sandbox=""
            srcDoc={compiledHtml}
            className="h-72 w-full rounded border border-slate-200 bg-white"
          />
        </div>
      </form>

      {success ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-900">
          {success}
        </div>
      ) : null}
      {error ? <ErrorState title="Email Designer Error" message={error} /> : null}

      {loading ? (
        <LoadingState label="Loading saved templates..." />
      ) : templates.length === 0 ? (
        <EmptyState title="No Templates" description="Create your first MJML/HTML template above." />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {templates.map((t) => (
            <div key={t.id} className="rounded-xl border border-slate-200 bg-white p-4 text-xs">
              <p className="font-semibold text-slate-900">{t.name}</p>
              <p className="text-slate-500">Subject: {t.subject}</p>
              <button
                type="button"
                onClick={() => {
                  setName(t.name);
                  setSubject(t.subject);
                  setMjmlSource(t.mjml_source);
                  setCompiledHtml(t.compiled_html);
                }}
                className="mt-2 rounded border border-slate-300 px-2.5 py-1 text-[11px]"
              >
                Load into Editor
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

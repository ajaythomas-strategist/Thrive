"use client";

import React, { useCallback, useEffect, useState } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { javascript } from "@codemirror/lang-javascript";
import { Monitor, Smartphone } from "lucide-react";

const STARTER_HTML = `<section style="font-family:sans-serif;padding:32px;text-align:center;">
  <h1 style="color:#1e3a8a;">KVJ Analytics — Corporate &amp; Institutional Training</h1>
  <p style="color:#475569;">Master Power BI, Excel Automation &amp; Data Analytics.</p>
</section>`;

interface LandingPageRow {
  id: string;
  title: string;
  slug: string;
  status: "draft" | "published" | "archived";
  version: number;
  html_content: string;
  form_enabled: boolean;
}

interface SubmissionRow {
  id: string;
  landing_page_id: string;
  full_name: string;
  email: string | null;
  organisation: string | null;
}

export function LandingBuilderClient() {
  const [pages, setPages] = useState<LandingPageRow[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [title, setTitle] = useState("New Landing Page");
  const [slug, setSlug] = useState("new-landing-page");
  const [formEnabled, setFormEnabled] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [tab, setTab] = useState<"html" | "css" | "js">("html");
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [htmlCode, setHtmlCode] = useState(STARTER_HTML);
  const [cssCode, setCssCode] = useState("body { margin: 0; background: #f8fafc; }");
  const [jsCode, setJsCode] = useState("// Custom landing page JS runs strictly inside sandbox");

  const loadPages = useCallback(async () => {
    const res = await fetch("/api/thrive/landing-pages");
    if (res.ok) {
      const json = (await res.json()) as {
        data?: LandingPageRow[];
        submissions?: SubmissionRow[];
      };
      setPages(json.data ?? []);
      setSubmissions(json.submissions ?? []);
    }
  }, []);

  useEffect(() => {
    void loadPages();
  }, [loadPages]);

  async function handleCreatePage(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    const res = await fetch("/api/thrive/landing-pages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        slug,
        htmlContent: htmlCode,
        formEnabled,
      }),
    });
    const json = (await res.json()) as { id?: string; error?: string };
    if (!res.ok) {
      setErrorMsg(json.error ?? "Failed to create landing page.");
      return;
    }
    setSelectedId(json.id ?? null);
    setStatusMsg(`Landing page "${title}" created as draft.`);
    await loadPages();
  }

  async function handleUpdatePage(patch: {
    id: string;
    status?: "draft" | "published" | "archived";
    bumpVersion?: boolean;
    saveHtml?: boolean;
  }) {
    setErrorMsg(null);
    setStatusMsg(null);
    const res = await fetch("/api/thrive/landing-pages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: patch.id,
        ...(patch.status ? { status: patch.status } : {}),
        ...(patch.bumpVersion ? { bumpVersion: true } : {}),
        ...(patch.saveHtml ? { htmlContent: htmlCode, title, formEnabled } : {}),
      }),
    });
    const json = (await res.json()) as { error?: string; version?: number; status?: string };
    if (!res.ok) {
      setErrorMsg(json.error ?? "Failed to update landing page.");
      return;
    }
    setStatusMsg(`Updated landing page (v${json.version ?? ""}, ${json.status ?? ""}).`);
    await loadPages();
  }

  const srcDoc = `<!DOCTYPE html><html><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><style>${cssCode}</style></head><body>${htmlCode}<script>${jsCode}</script></body></html>`;

  return (
    <div className="space-y-4">
      <form onSubmit={handleCreatePage} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-5">
        <input
          type="text"
          required
          placeholder="Landing Page Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs md:col-span-2"
        />
        <input
          type="text"
          required
          placeholder="slug-name"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
        <label className="flex items-center gap-2 text-xs text-slate-700">
          <input
            type="checkbox"
            checked={formEnabled}
            onChange={(e) => setFormEnabled(e.target.checked)}
          />
          Public Form Enabled
        </label>
        <button type="submit" className="rounded-lg bg-blue-900 px-4 py-2 text-xs font-medium text-white">
          + Create Landing Page
        </button>
      </form>

      {statusMsg ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-900">
          {statusMsg}
        </div>
      ) : null}
      {errorMsg ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-900">
          {errorMsg}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
            {(["html", "css", "js"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`rounded-md px-3 py-1 text-xs font-medium uppercase ${
                  tab === t ? "bg-blue-900 text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                {t}
              </button>
            ))}
            {selectedId ? (
              <button
                type="button"
                onClick={() => void handleUpdatePage({ id: selectedId, saveHtml: true, bumpVersion: true })}
                className="ml-auto rounded-md bg-slate-900 px-3 py-1 text-xs font-medium text-white"
              >
                Save New Version
              </button>
            ) : (
              <span className="ml-auto text-[11px] text-slate-500">CodeMirror 6</span>
            )}
          </div>

          {tab === "html" && (
            <CodeMirror value={htmlCode} height="320px" extensions={[html()]} onChange={setHtmlCode} />
          )}
          {tab === "css" && (
            <CodeMirror value={cssCode} height="320px" extensions={[css()]} onChange={setCssCode} />
          )}
          {tab === "js" && (
            <CodeMirror value={jsCode} height="320px" extensions={[javascript()]} onChange={setJsCode} />
          )}
        </div>

        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <span className="text-xs font-medium text-slate-700">Sandboxed Live Preview</span>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setViewport("desktop")}
                className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs ${
                  viewport === "desktop" ? "bg-blue-900 text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                <Monitor className="h-3.5 w-3.5" /> Desktop
              </button>
              <button
                type="button"
                onClick={() => setViewport("mobile")}
                className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs ${
                  viewport === "mobile" ? "bg-blue-900 text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" /> Mobile
              </button>
            </div>
          </div>

          <div className="flex justify-center bg-slate-100 p-3">
            <iframe
              title="THRIVE Landing Page Preview"
              sandbox="allow-scripts"
              srcDoc={srcDoc}
              className={`h-[320px] rounded border border-slate-300 bg-white transition-all ${
                viewport === "mobile" ? "w-[360px]" : "w-full"
              }`}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="mb-2 text-sm font-semibold text-slate-900">Landing Pages ({pages.length})</h3>
          <ul className="space-y-2 text-xs">
            {pages.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 p-2.5">
                <div>
                  <p className="font-medium text-slate-900">
                    {p.title} <span className="text-slate-400">v{p.version}</span>
                  </p>
                  <p className="text-[11px] text-slate-500">
                    /{p.slug} • {p.status}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(p.id);
                      setTitle(p.title);
                      setSlug(p.slug);
                      setHtmlCode(p.html_content);
                      setFormEnabled(p.form_enabled);
                    }}
                    className="rounded border border-slate-300 px-2 py-1 text-[11px]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void handleUpdatePage({
                        id: p.id,
                        status: p.status === "published" ? "draft" : "published",
                      })
                    }
                    className="rounded border border-blue-300 bg-blue-50 px-2 py-1 text-[11px] text-blue-900"
                  >
                    {p.status === "published" ? "Unpublish" : "Publish"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="mb-2 text-sm font-semibold text-slate-900">Public Form Submissions ({submissions.length})</h3>
          <ul className="space-y-2 text-xs">
            {submissions.map((s) => (
              <li key={s.id} className="rounded-lg border border-slate-100 p-2.5">
                <p className="font-medium text-slate-900">{s.full_name}</p>
                <p className="text-slate-500">
                  {s.email ?? "No email"} • {s.organisation ?? "Individual"}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

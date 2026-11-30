"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas, IText, Rect, Circle } from "fabric";
import { Download, Layers, Redo2, Square, Type, Undo2 } from "lucide-react";

const PRESETS = [
  { label: "Instagram Post (1080×1080)", w: 540, h: 540, exportMultiplier: 2 },
  { label: "LinkedIn Post (1200×627)", w: 600, h: 314, exportMultiplier: 2 },
  { label: "Email Banner (600×250)", w: 600, h: 250, exportMultiplier: 1 },
];

export function PosterStudioClient() {
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const fabricRef = useRef<Canvas | null>(null);
  const [presetIdx, setPresetIdx] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  const [redoStack, setRedoStack] = useState<string[]>([]);
  const [layerCount, setLayerCount] = useState(0);
  const [savedJson, setSavedJson] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [designTitle, setDesignTitle] = useState("THRIVE Poster Design");
  const [savedDesigns, setSavedDesigns] = useState<
    Array<{ id: string; title: string; category: string; canvas_json: Record<string, unknown> }>
  >([]);

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/thrive/creatives");
      if (res.ok) {
        const json = (await res.json()) as {
          data?: Array<{ id: string; title: string; category: string; canvas_json: Record<string, unknown> }>;
        };
        setSavedDesigns(json.data ?? []);
      }
    })();
  }, []);

  useEffect(() => {
    if (!canvasElRef.current) return;
    const preset = PRESETS[presetIdx];
    const canvas = new Canvas(canvasElRef.current, {
      width: preset.w,
      height: preset.h,
      backgroundColor: "#ffffff",
    });
    fabricRef.current = canvas;

    const saveState = () => {
      const json = JSON.stringify(canvas.toJSON());
      setHistory((prev) => [...prev.slice(-15), json]);
      setRedoStack([]);
      setLayerCount(canvas.getObjects().length);
    };

    canvas.on("object:added", saveState);
    canvas.on("object:modified", saveState);
    canvas.on("object:removed", saveState);

    return () => {
      canvas.dispose();
      fabricRef.current = null;
    };
  }, [presetIdx]);

  function addHeading() {
    const c = fabricRef.current;
    if (!c) return;
    const text = new IText("KVJ Analytics — Training & BI", {
      left: 40,
      top: 40,
      fontSize: 24,
      fill: "#0f172a",
      fontFamily: "sans-serif",
    });
    c.add(text);
    c.setActiveObject(text);
  }

  function addBox() {
    const c = fabricRef.current;
    if (!c) return;
    const rect = new Rect({
      left: 50,
      top: 100,
      width: 180,
      height: 80,
      fill: "#1e3a8a",
      rx: 8,
      ry: 8,
    });
    c.add(rect);
  }

  function addBadge() {
    const c = fabricRef.current;
    if (!c) return;
    const circle = new Circle({
      left: 120,
      top: 120,
      radius: 40,
      fill: "#0f766e",
    });
    c.add(circle);
  }

  async function handleUndo() {
    const c = fabricRef.current;
    if (!c || history.length < 2) return;
    const current = history[history.length - 1];
    const prev = history[history.length - 2];
    setRedoStack((r) => [...r, current]);
    setHistory((h) => h.slice(0, -1));
    await c.loadFromJSON(JSON.parse(prev));
    c.renderAll();
    setLayerCount(c.getObjects().length);
  }

  async function handleRedo() {
    const c = fabricRef.current;
    if (!c || redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setHistory((h) => [...h, next]);
    await c.loadFromJSON(JSON.parse(next));
    c.renderAll();
    setLayerCount(c.getObjects().length);
  }

  async function saveDesignToBff() {
    const c = fabricRef.current;
    if (!c) return;
    const canvasObj = c.toJSON() as Record<string, unknown>;
    const jsonStr = JSON.stringify(canvasObj);
    setSavedJson(jsonStr);
    const res = await fetch("/api/thrive/creatives", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: designTitle || "Untitled Poster",
        category: PRESETS[presetIdx].label,
        canvasJson: canvasObj,
      }),
    });
    if (res.ok) {
      const listRes = await fetch("/api/thrive/creatives");
      if (listRes.ok) {
        const listJson = (await listRes.json()) as {
          data?: Array<{ id: string; title: string; category: string; canvas_json: Record<string, unknown> }>;
        };
        setSavedDesigns(listJson.data ?? []);
      }
      setStatusMsg(`Design "${designTitle}" saved to Creative Studio (${c.getObjects().length} layers).`);
    } else {
      setStatusMsg(`Design cached locally (${c.getObjects().length} layers).`);
    }
  }

  async function reloadSavedDesign(overrideJson?: Record<string, unknown>) {
    const c = fabricRef.current;
    const payload = overrideJson ?? (savedJson ? (JSON.parse(savedJson) as Record<string, unknown>) : null);
    if (!c || !payload) return;
    await c.loadFromJSON(payload);
    c.renderAll();
    setLayerCount(c.getObjects().length);
    setStatusMsg("Reloaded saved editable design.");
  }

  function exportImage(format: "png" | "jpeg") {
    const c = fabricRef.current;
    if (!c) return;
    const dataUrl = c.toDataURL({
      format,
      quality: 0.92,
      multiplier: PRESETS[presetIdx].exportMultiplier,
    });
    const link = document.createElement("a");
    link.download = `thrive-creative.${format === "jpeg" ? "jpg" : "png"}`;
    link.href = dataUrl;
    link.click();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3">
        <select
          aria-label="Canvas preset"
          value={presetIdx}
          onChange={(e) => setPresetIdx(Number(e.target.value))}
          className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
        >
          {PRESETS.map((p, idx) => (
            <option key={p.label} value={idx}>
              {p.label}
            </option>
          ))}
        </select>
        <button type="button" onClick={addHeading} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs hover:bg-slate-50">
          <Type className="h-3.5 w-3.5" /> Add Text
        </button>
        <button type="button" onClick={addBox} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs hover:bg-slate-50">
          <Square className="h-3.5 w-3.5" /> Add Shape
        </button>
        <button type="button" onClick={addBadge} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs hover:bg-slate-50">
          Add Circle
        </button>
        <button type="button" onClick={handleUndo} disabled={history.length < 2} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs disabled:opacity-40">
          <Undo2 className="h-3.5 w-3.5" /> Undo
        </button>
        <button type="button" onClick={handleRedo} disabled={redoStack.length === 0} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs disabled:opacity-40">
          <Redo2 className="h-3.5 w-3.5" /> Redo
        </button>
        <span className="ml-auto inline-flex items-center gap-1 text-xs text-slate-500">
          <Layers className="h-3.5 w-3.5" /> {layerCount} layers
        </span>
        <input
          type="text"
          aria-label="Design Title"
          value={designTitle}
          onChange={(e) => setDesignTitle(e.target.value)}
          className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
        />
        <button type="button" onClick={() => void saveDesignToBff()} className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-900 hover:bg-blue-100">
          Save Design
        </button>
        <button type="button" onClick={() => void reloadSavedDesign()} disabled={!savedJson} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40">
          Reload Saved
        </button>
        <button type="button" onClick={() => exportImage("png")} className="inline-flex items-center gap-1 rounded-lg bg-blue-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800">
          <Download className="h-3.5 w-3.5" /> Export PNG
        </button>
        <button type="button" onClick={() => exportImage("jpeg")} className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700">
          <Download className="h-3.5 w-3.5" /> Export JPG
        </button>
      </div>

      {statusMsg ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
          {statusMsg}
        </div>
      ) : null}

      <div className="flex justify-center overflow-auto rounded-xl border border-slate-200 bg-slate-100 p-6">
        <canvas ref={canvasElRef} className="border border-slate-300 shadow-sm" />
      </div>

      {savedDesigns.length > 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="mb-2 text-xs font-semibold text-slate-800">Saved Creative Designs ({savedDesigns.length})</h3>
          <div className="grid gap-2 sm:grid-cols-3">
            {savedDesigns.map((d) => (
              <div key={d.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-2 text-xs">
                <div>
                  <p className="font-medium text-slate-900">{d.title}</p>
                  <p className="text-[11px] text-slate-500">{d.category}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDesignTitle(d.title);
                    void reloadSavedDesign(d.canvas_json);
                  }}
                  className="rounded border border-slate-300 px-2 py-1 text-[11px]"
                >
                  Load
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

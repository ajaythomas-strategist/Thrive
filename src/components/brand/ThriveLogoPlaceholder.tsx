import React from "react";

interface ThriveLogoPlaceholderProps {
  compact?: boolean;
}

/**
 * Temporary neutral brand placeholder until the official KVJ Analytics logo
 * file is supplied by the owner. Do not replace with an invented brand logo.
 */
export function ThriveLogoPlaceholder({ compact = false }: ThriveLogoPlaceholderProps) {
  return (
    <div className="flex items-center gap-2.5" aria-label="THRIVE by KVJ Analytics">
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-slate-900 text-xs font-bold tracking-wider text-white"
        title="Temporary Placeholder — Official KVJ Logo Pending"
      >
        KVJ
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="text-sm font-semibold tracking-tight text-slate-900">
            THRIVE
          </div>
          <div className="text-[11px] text-slate-500">
            by KVJ Analytics
          </div>
        </div>
      )}
    </div>
  );
}

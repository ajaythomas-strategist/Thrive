import React from "react";

interface ThriveLogoPlaceholderProps {
  compact?: boolean;
}

/**
 * Official KVJ Analytics brand header for THRIVE.
 */
export function ThriveLogoPlaceholder({ compact = false }: ThriveLogoPlaceholderProps) {
  return (
    <div className="flex items-center gap-2.5" aria-label="THRIVE by KVJ Analytics">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/kvj-logo.png"
        alt="KVJ Analytics"
        className={compact ? "h-8 w-auto object-contain" : "h-9 w-auto object-contain"}
      />
      {!compact && (
        <div className="border-l border-slate-200 pl-2.5 text-sm font-semibold tracking-tight text-slate-900">
          THRIVE
        </div>
      )}
    </div>
  );
}

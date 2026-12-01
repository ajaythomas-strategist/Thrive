import React from "react";
import Image from "next/image";

interface ThriveLogoPlaceholderProps {
  compact?: boolean;
}

/**
 * Official KVJ Analytics brand header for THRIVE.
 */
export function ThriveLogoPlaceholder({ compact = false }: ThriveLogoPlaceholderProps) {
  return (
    <div className="flex items-center gap-2.5" aria-label="THRIVE by KVJ Analytics">
      <Image
        src="/kvj-logo.png"
        alt="KVJ Analytics"
        width={compact ? 96 : 116}
        height={36}
        priority
        className={compact ? "h-7 w-auto object-contain" : "h-8 w-auto object-contain"}
      />
      {!compact && (
        <div className="border-l border-slate-200 pl-2.5 text-sm font-bold tracking-tight text-indigo-950">
          THRIVE
        </div>
      )}
    </div>
  );
}

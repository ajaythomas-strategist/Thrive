"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 420,
  damping: 32,
  mass: 0.8,
};

export const EASE_PREMIUM = [0.22, 1, 0.36, 1] as const;

export function PageShell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: EASE_PREMIUM }}
      className={cn("space-y-6", className)}
    >
      {children}
    </motion.div>
  );
}

export function FadeIn({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, delay, ease: EASE_PREMIUM }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: 0.05 },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 14, scale: 0.985 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.32, ease: EASE_PREMIUM },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export interface TabOption<T extends string> {
  value: T;
  label: string;
  badge?: number | string;
  icon?: React.ReactNode;
}

export function AnimatedTabs<T extends string>({
  options,
  value,
  onChange,
  layoutId = "animated-tabs",
  accentClass = "from-indigo-600 to-violet-600",
  className,
}: {
  options: TabOption<T>[];
  value: T;
  onChange: (val: T) => void;
  layoutId?: string;
  accentClass?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "glass-subtle inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-xl p-1",
        className
      )}
    >
      {options.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            onClick={() => onChange(tab.value)}
            className={cn(
              "relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12.5px] font-medium tracking-[-0.01em] transition-colors",
              active ? "text-slate-950 font-semibold" : "text-slate-500 hover:text-slate-900"
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={SPRING_SNAPPY}
                className="absolute inset-0 rounded-lg bg-white shadow-[0_1px_3px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/[0.06]"
              >
                <span
                  className={cn(
                    "absolute right-3 bottom-0 left-3 h-[2px] rounded-full bg-gradient-to-r",
                    accentClass
                  )}
                />
              </motion.span>
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {tab.icon}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={cn(
                    "tabular rounded-md px-1.5 py-0.5 text-[10px] font-semibold leading-none",
                    active
                      ? "bg-slate-900/[0.06] text-slate-800"
                      : "bg-slate-900/[0.04] text-slate-500"
                  )}
                >
                  {tab.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function ModalHeaderWave() {
  return (
    <svg
      viewBox="0 0 360 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="pointer-events-none absolute top-0 right-0 bottom-0 h-full w-[240px] opacity-85"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M360 0C300 18 258 58 190 96H360V0Z"
        fill="#268C83"
        fillOpacity="0.45"
      />
      <path
        d="M360 32C312 44 274 74 226 96H360V32Z"
        fill="#D97745"
        fillOpacity="0.62"
      />
      <path
        d="M360 66C328 74 298 86 276 96H360V66Z"
        fill="#D5A642"
        fillOpacity="0.55"
      />
    </svg>
  );
}

export function GlassModal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = "max-w-xl",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0B221B]/52 backdrop-blur-[6px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.955, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={SPRING_SNAPPY}
            className={cn(
              "relative z-10 flex max-h-[86vh] w-full flex-col overflow-hidden rounded-[22px] border border-[#DDD8CB] bg-[#FAF9F4] shadow-[0_34px_84px_-20px_rgba(11,34,27,0.46),0_4px_18px_-4px_rgba(11,34,27,0.16)]",
              maxWidth
            )}
          >
            {/* Signature Nordic Luxe Forest Green Header */}
            <div className="relative shrink-0 overflow-hidden bg-gradient-to-r from-[#134033] via-[#164A3B] to-[#1A5848] px-6 py-5 text-white">
              <ModalHeaderWave />
              <div className="relative z-10 flex items-start justify-between gap-4">
                <div className="min-w-0 pr-4">
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#EBC56B]" />
                    <span className="text-[10px] font-semibold tracking-[0.12em] text-[#C8DDD2] uppercase">
                      Thrive Workspace
                    </span>
                  </div>
                  <h3 className="truncate text-[18px] font-semibold tracking-[-0.02em] text-white">
                    {title}
                  </h3>
                  {subtitle && (
                    <p className="mt-0.5 text-[12px] text-[#CDE0D6]/90">{subtitle}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/12 text-white backdrop-blur-xs transition-all hover:bg-white/25 active:scale-95"
                  aria-label="Close modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Warm Ivory Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function SlideDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  widthClass = "max-w-2xl",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  widthClass?: string;
}) {
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0B221B]/52 backdrop-blur-[6px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.955, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={SPRING_SNAPPY}
            className={cn(
              "relative z-10 flex max-h-[86vh] w-full flex-col overflow-hidden rounded-[22px] border border-[#DDD8CB] bg-[#FAF9F4] shadow-[0_34px_84px_-20px_rgba(11,34,27,0.46),0_4px_18px_-4px_rgba(11,34,27,0.16)]",
              widthClass
            )}
          >
            {/* Signature Nordic Luxe Forest Green Header */}
            <div className="relative shrink-0 overflow-hidden bg-gradient-to-r from-[#134033] via-[#164A3B] to-[#1A5848] px-6 py-5 text-white">
              <ModalHeaderWave />
              <div className="relative z-10 flex items-start justify-between gap-4">
                <div className="min-w-0 pr-4">
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#EBC56B]" />
                    <span className="text-[10px] font-semibold tracking-[0.12em] text-[#C8DDD2] uppercase">
                      Details &amp; Activity
                    </span>
                  </div>
                  <h3 className="truncate text-[18px] font-semibold tracking-[-0.02em] text-white">
                    {title}
                  </h3>
                  {subtitle && (
                    <p className="mt-0.5 text-[12px] text-[#CDE0D6]/90">{subtitle}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/12 text-white backdrop-blur-xs transition-all hover:bg-white/25 active:scale-95"
                  aria-label="Close modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Warm Ivory Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

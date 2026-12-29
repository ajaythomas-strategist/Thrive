"use client";

import React from "react";
import { ChevronDown, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

export function GlassCard({
  children,
  className,
  hover = false,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "glass-panel rounded-2xl p-5",
        hover &&
          "cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-900/10 hover:bg-white/95 hover:shadow-[0_14px_34px_-12px_rgba(15,23,42,0.12)]",
        className
      )}
    >
      {children}
    </div>
  );
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "gradient";

export function Button({
  children,
  variant = "primary",
  size = "md",
  gradientClass = "from-indigo-600 to-violet-600",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: "xs" | "sm" | "md" | "lg";
  gradientClass?: string;
}) {
  const sizes = {
    xs: "px-2.5 py-1.5 text-[11px] rounded-lg gap-1.5",
    sm: "px-3.5 py-2 text-xs rounded-xl gap-1.5",
    md: "px-4 py-2.5 text-[13px] rounded-xl gap-2",
    lg: "px-5 py-2.5 text-sm rounded-xl gap-2",
  };
  const variants: Record<ButtonVariant, string> = {
    primary:
      "bg-[#174C3C] text-white shadow-[0_1px_2px_rgba(23,44,39,0.22),0_4px_12px_-4px_rgba(23,76,60,0.35)] hover:bg-[#10372B] active:scale-[0.985]",
    gradient: cn(
      "bg-gradient-to-r text-white shadow-[0_1px_2px_rgba(23,44,39,0.16),0_6px_16px_-6px_rgba(23,76,60,0.35)] hover:brightness-105 active:scale-[0.985]",
      gradientClass
    ),
    secondary:
      "glass-pill text-[#1E2C27] hover:bg-[#FAF9F4] hover:border-[#D6D1C2] active:scale-[0.985]",
    ghost:
      "text-[#55665D] hover:bg-[#174C3C]/[0.06] hover:text-[#174C3C] active:scale-[0.985]",
    danger:
      "bg-[#B85C5C] text-white shadow-sm hover:bg-[#9D4A4A] active:scale-[0.985]",
  };

  return (
    <button
      {...props}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center font-medium tracking-[-0.01em] transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-45",
        sizes[size],
        variants[variant],
        className
      )}
    >
      {children}
    </button>
  );
}

export function Badge({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium tracking-[-0.005em] whitespace-nowrap",
        className
      )}
    >
      {children}
    </span>
  );
}

export function KpiCard({
  label,
  value,
  subtext,
  icon,
  accentGradient = "from-indigo-600 to-violet-600",
  delta,
  deltaPositive = true,
  restricted = false,
}: {
  label: string;
  value: string;
  subtext?: string;
  icon: React.ReactNode;
  accentGradient?: string;
  delta?: string;
  deltaPositive?: boolean;
  restricted?: boolean;
}) {
  return (
    <GlassCard className="relative overflow-hidden p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.05em] text-[#75847B] uppercase">
            {label}
          </p>
          {restricted ? (
            <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#F0EDE4] px-2.5 py-1 text-xs font-medium text-[#75847B]">
              <Lock className="h-3.5 w-3.5" />
              Restricted
            </div>
          ) : (
            <p className="tabular mt-2 truncate text-[26px] font-semibold leading-none tracking-[-0.03em] text-[#1E2C27]">
              {value}
            </p>
          )}
        </div>
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm",
            accentGradient
          )}
        >
          {icon}
        </div>
      </div>
      {(subtext || (delta && !restricted)) && (
        <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-slate-900/[0.05] pt-2.5">
          {delta && !restricted && (
            <span
              className={cn(
                "tabular inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
                deltaPositive
                  ? "bg-emerald-500/12 text-emerald-700"
                  : "bg-amber-500/14 text-amber-800"
              )}
            >
              {delta}
            </span>
          )}
          {subtext && <span className="truncate text-[12px] text-slate-500">{subtext}</span>}
        </div>
      )}
    </GlassCard>
  );
}

export function ProgressBar({
  value,
  gradientClass = "from-indigo-600 to-violet-600",
  heightClass = "h-1.5",
  className,
}: {
  value: number;
  gradientClass?: string;
  heightClass?: string;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-full bg-slate-900/[0.07]",
        heightClass,
        className
      )}
    >
      <div
        className={cn("h-full rounded-full bg-gradient-to-r transition-all duration-500", gradientClass)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "w-full rounded-xl border border-[#E2DDD0] bg-white px-3.5 py-2.5 text-[13px] font-medium text-[#1E2C27] placeholder:font-normal placeholder:text-[#9AA69E] shadow-[0_1px_2px_rgba(23,44,39,0.03)] transition-all hover:border-[#CFC9B8] focus:border-[#174C3C] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#174C3C]/12",
        className
      )}
    />
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        "w-full rounded-xl border border-[#E2DDD0] bg-white px-3.5 py-2.5 text-[13px] font-medium text-[#1E2C27] placeholder:font-normal placeholder:text-[#9AA69E] shadow-[0_1px_2px_rgba(23,44,39,0.03)] transition-all hover:border-[#CFC9B8] focus:border-[#174C3C] focus:bg-white focus:outline-none focus:ring-3 focus:ring-[#174C3C]/12",
        className
      )}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  // Split width utilities to the outer wrapper so the chevron always aligns tightly
  const tokens = (className ?? "").split(/\s+/).filter(Boolean);
  const wrapperTokens = tokens.filter(
    (t) => t.startsWith("w-") || t.startsWith("min-w-") || t.startsWith("max-w-")
  );
  const innerTokens = tokens.filter(
    (t) => !t.startsWith("w-") && !t.startsWith("min-w-") && !t.startsWith("max-w-")
  );
  const hasWidth = wrapperTokens.length > 0;

  return (
    <div
      className={cn(
        "relative inline-flex items-center",
        hasWidth ? wrapperTokens.join(" ") : "w-full"
      )}
    >
      <select
        {...props}
        className={cn(
          "w-full cursor-pointer appearance-none rounded-xl border border-slate-900/10 bg-white/95 py-2 pr-8 pl-3 text-[13px] font-medium text-slate-800 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all hover:border-slate-900/20 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15",
          innerTokens.join(" ")
        )}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
    </div>
  );
}

export function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block space-y-1.5", className)}>
      {label && (
        <span className="block text-[10.5px] font-semibold tracking-[0.055em] text-[#5C6D64] uppercase">
          {label}
        </span>
      )}
      {children}
    </label>
  );
}

export function Avatar({
  initials,
  color = "#174C3C",
  size = "sm",
  title,
}: {
  initials: string;
  color?: string;
  size?: "xs" | "sm" | "md" | "lg";
  title?: string;
}) {
  const sizes = {
    xs: "h-6 w-6 text-[10px]",
    sm: "h-7 w-7 text-[11px]",
    md: "h-9 w-9 text-xs",
    lg: "h-11 w-11 text-sm",
  };
  return (
    <span
      title={title}
      style={{ backgroundColor: color }}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold tracking-tight text-white shadow-xs ring-2 ring-white",
        sizes[size]
      )}
    >
      {initials}
    </span>
  );
}

export function SectionHeader({
  title,
  subtitle,
  badge,
  actions,
  accentClass = "from-indigo-600 to-violet-600",
}: {
  title: string;
  subtitle?: string;
  badge?: string;
  actions?: React.ReactNode;
  accentClass?: string;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        {badge && (
          <div className="mb-1 inline-flex items-center gap-2">
            <span
              className={cn("h-1.5 w-1.5 rounded-full bg-gradient-to-r", accentClass)}
            />
            <span className="text-[10.5px] font-semibold tracking-[0.07em] text-[#75847B] uppercase">
              {badge}
            </span>
          </div>
        )}
        <h1 className="text-2xl font-semibold tracking-[-0.03em] text-[#1E2C27] sm:text-[26px]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-0.5 max-w-2xl text-[13px] leading-relaxed text-[#75847B]">
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function ViewToggle({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (val: string) => void;
  options: { value: string; label: string; icon: React.ReactNode }[];
}) {
  return (
    <div className="glass-subtle inline-flex items-center gap-0.5 rounded-xl p-1">
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all",
              active
                ? "bg-white text-slate-950 shadow-xs ring-1 ring-slate-900/[0.06]"
                : "text-slate-500 hover:text-slate-900"
            )}
          >
            {opt.icon}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <GlassCard className="flex flex-col items-center justify-center py-12 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-600">
        {icon}
      </div>
      <h4 className="text-sm font-semibold text-slate-900">{title}</h4>
      <p className="mt-1 max-w-sm text-xs text-slate-500">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </GlassCard>
  );
}

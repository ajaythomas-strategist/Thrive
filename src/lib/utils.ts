import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { CurrencyCode, SegmentKey, FinancialEntry } from "@/types/domain";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const CURRENCY_CONFIG: Record<
  CurrencyCode,
  { symbol: string; locale: string; label: string; rateFromInr: number }
> = {
  INR: { symbol: "₹", locale: "en-IN", label: "Indian Rupee (₹)", rateFromInr: 1 },
  USD: { symbol: "$", locale: "en-US", label: "US Dollar ($)", rateFromInr: 1 / 84 },
  EUR: { symbol: "€", locale: "de-DE", label: "Euro (€)", rateFromInr: 1 / 91 },
  GBP: { symbol: "£", locale: "en-GB", label: "British Pound (£)", rateFromInr: 1 / 106 },
  AED: { symbol: "AED ", locale: "en-AE", label: "UAE Dirham (AED)", rateFromInr: 1 / 22.9 },
  SGD: { symbol: "S$", locale: "en-SG", label: "Singapore Dollar (S$)", rateFromInr: 1 / 62.5 },
};

export const CURRENCY_OPTIONS = Object.entries(CURRENCY_CONFIG).map(([code, meta]) => ({
  code: code as CurrencyCode,
  ...meta,
}));

export function formatMoney(
  amountInInr: number,
  currency: CurrencyCode = "INR",
  compact = false
): string {
  const cfg = CURRENCY_CONFIG[currency] ?? CURRENCY_CONFIG.INR;
  const converted = amountInInr * cfg.rateFromInr;
  const abs = Math.abs(converted);
  const sign = converted < 0 ? "-" : "";

  if (compact) {
    if (currency === "INR") {
      if (abs >= 10000000) return `${sign}₹${(abs / 10000000).toFixed(2)}Cr`;
      if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(2)}L`;
      if (abs >= 1000) return `${sign}₹${(abs / 1000).toFixed(1)}k`;
      return `${sign}₹${Math.round(abs)}`;
    }
    if (abs >= 1000000) return `${sign}${cfg.symbol}${(abs / 1000000).toFixed(2)}M`;
    if (abs >= 1000) return `${sign}${cfg.symbol}${(abs / 1000).toFixed(1)}k`;
    return `${sign}${cfg.symbol}${Math.round(abs)}`;
  }

  return `${sign}${cfg.symbol}${Math.round(abs).toLocaleString(cfg.locale)}`;
}

export function formatShortDate(dateStr: string): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr + "T00:00:00");
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function formatHour(hour: number): string {
  const whole = Math.floor(hour);
  const mins = Math.round((hour - whole) * 60);
  const suffix = whole >= 12 ? "PM" : "AM";
  const h12 = whole % 12 === 0 ? 12 : whole % 12;
  return mins === 0 ? `${h12} ${suffix}` : `${h12}:${String(mins).padStart(2, "0")} ${suffix}`;
}

export function todayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export const SEGMENT_META: Record<
  SegmentKey,
  {
    label: string;
    short: string;
    hex: string;
    gradient: string;
    badgeBg: string;
    badgeText: string;
    dot: string;
    ring: string;
    border: string;
  }
> = {
  work: {
    label: "Work & Planner",
    short: "Work",
    hex: "#174C3C",
    gradient: "from-[#174C3C] to-[#268C83]",
    badgeBg: "bg-[#E9F3EA]",
    badgeText: "text-[#174C3C]",
    dot: "bg-[#174C3C]",
    ring: "ring-[#174C3C]/20",
    border: "border-[#C3DCC9]",
  },
  colleges: {
    label: "Colleges",
    short: "Colleges",
    hex: "#268C83",
    gradient: "from-[#268C83] to-[#174C3C]",
    badgeBg: "bg-[#E6F2F0]",
    badgeText: "text-[#1D6D66]",
    dot: "bg-[#268C83]",
    ring: "ring-[#268C83]/20",
    border: "border-[#C8DFDC]",
  },
  courses: {
    label: "Online & Office Courses",
    short: "Courses",
    hex: "#1E6B52",
    gradient: "from-[#174C3C] to-[#2A7F62]",
    badgeBg: "bg-[#E9F3EA]",
    badgeText: "text-[#174C3C]",
    dot: "bg-[#1E6B52]",
    ring: "ring-[#1E6B52]/20",
    border: "border-[#C3DCC9]",
  },
  projects: {
    label: "Client Projects",
    short: "Projects",
    hex: "#2B7A78",
    gradient: "from-[#268C83] to-[#1D5D5B]",
    badgeBg: "bg-[#E8F2F2]",
    badgeText: "text-[#1D5D5B]",
    dot: "bg-[#2B7A78]",
    ring: "ring-[#2B7A78]/20",
    border: "border-[#C4DCDB]",
  },
  corporate: {
    label: "Corporate Trainings",
    short: "Corporate",
    hex: "#D5A642",
    gradient: "from-[#D5A642] to-[#B68425]",
    badgeBg: "bg-[#FBF4E2]",
    badgeText: "text-[#7A5915]",
    dot: "bg-[#D5A642]",
    ring: "ring-[#D5A642]/25",
    border: "border-[#E9D5A2]",
  },
  marketing: {
    label: "Marketing",
    short: "Marketing",
    hex: "#D97745",
    gradient: "from-[#D97745] to-[#BC5E2E]",
    badgeBg: "bg-[#FBF0DF]",
    badgeText: "text-[#9A4A22]",
    dot: "bg-[#D97745]",
    ring: "ring-[#D97745]/25",
    border: "border-[#EBCFB0]",
  },
};

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const MONTH_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export function computeEntityLedger(
  entityId: string,
  totalContract: number,
  entries: FinancialEntry[]
) {
  const relevant = entries.filter((e) => e.entityId === entityId);
  const received = relevant
    .filter((e) => e.type === "payment")
    .reduce((sum, e) => sum + e.amount, 0);
  const expenses = relevant
    .filter((e) => e.type === "expense")
    .reduce((sum, e) => sum + e.amount, 0);
  const pending = Math.max(0, totalContract - received);
  const projectedProfit = totalContract - expenses;
  const realizedProfit = received - expenses;
  const marginPct = totalContract > 0 ? Math.round((projectedProfit / totalContract) * 100) : 0;
  const status: "paid" | "partial" | "unpaid" =
    totalContract <= 0
      ? "unpaid"
      : received >= totalContract
      ? "paid"
      : received > 0
      ? "partial"
      : "unpaid";

  return {
    totalContract,
    received,
    pending,
    expenses,
    projectedProfit,
    realizedProfit,
    marginPct,
    status,
    entries: relevant,
  };
}

export function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36).slice(-4)}`;
}

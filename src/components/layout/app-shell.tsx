"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LazyMotion, m, AnimatePresence, MotionConfig } from "framer-motion";

const loadMotionFeatures = () =>
  import("@/components/motion/features").then((mod) => mod.default);
import { Toaster, toast } from "sonner";
import {
  LayoutGrid,
  CalendarCheck2,
  GraduationCap,
  Laptop,
  Briefcase,
  Building2,
  Megaphone,
  Users,
  Settings,
  Search,
  Menu,
  X,
  Eye,
  Lock,
  Flame,
  ArrowRight,
  Bell,
  ChevronDown,
  LogIn,
  LogOut,
  Database,
} from "lucide-react";
import { useThrive } from "@/lib/data/store";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { cn, formatShortDate, MONTH_SHORT } from "@/lib/utils";
import { Avatar } from "@/components/ui/glass";
import { SPRING_SNAPPY, GlassModal } from "@/components/motion/primitives";

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  badge?: string;
}

function ThriveBarsLogo() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden="true"
    >
      <rect x="3" y="18" width="5" height="10" rx="2.5" fill="#D97745" />
      <rect x="10.5" y="12" width="5" height="16" rx="2.5" fill="#E3934B" />
      <rect x="18" y="8" width="5" height="20" rx="2.5" fill="#D5A642" />
      <rect x="25.5" y="4" width="4.5" height="24" rx="2.25" fill="#EBC56B" />
    </svg>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    data,
    activeUser,
    setActiveUser,
    canViewFinancials,
    hydrated,
    authChecked,
    syncStatus,
    authEmail,
    signOut,
  } = useThrive();
  const isLoginRoute = pathname === "/login";
  const supabaseConfigured = getSupabaseConfig().isConfigured;

  // Client-side safety net: never show the workspace when signed out
  React.useEffect(() => {
    if (!isLoginRoute && supabaseConfigured && hydrated && authChecked && !authEmail) {
      router.replace("/login");
    }
  }, [isLoginRoute, supabaseConfigured, hydrated, authChecked, authEmail, router]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const renewalAlertCount = useMemo(
    () =>
      data.yoyRenewals.filter(
        (r) =>
          [12, 1, 2].includes(r.lastYearMonth) &&
          r.renewalStatus !== "renewed" &&
          r.renewalStatus !== "declined" &&
          r.renewalStatus !== "not_interested"
      ).length,
    [data.yoyRenewals]
  );

  const navGroups: { heading?: string; items: NavItem[] }[] = useMemo(
    () => [
      {
        items: [
          {
            href: "/",
            label: "Dashboard",
            icon: <LayoutGrid className="h-[17px] w-[17px]" />,
          },
          {
            href: "/work",
            label: "Work & Planner",
            icon: <CalendarCheck2 className="h-[17px] w-[17px]" />,
          },
        ],
      },
      {
        heading: "Business Segments",
        items: [
          {
            href: "/colleges",
            label: "Colleges",
            icon: <GraduationCap className="h-[17px] w-[17px]" />,
            badge: renewalAlertCount > 0 ? `${renewalAlertCount} YoY` : undefined,
          },
          {
            href: "/courses",
            label: "Online & Office",
            icon: <Laptop className="h-[17px] w-[17px]" />,
          },
          {
            href: "/projects",
            label: "Client Projects",
            icon: <Briefcase className="h-[17px] w-[17px]" />,
          },
          {
            href: "/corporate",
            label: "Corporate",
            icon: <Building2 className="h-[17px] w-[17px]" />,
          },
        ],
      },
      {
        heading: "Growth",
        items: [
          {
            href: "/marketing",
            label: "Marketing",
            icon: <Megaphone className="h-[17px] w-[17px]" />,
          },
        ],
      },
      {
        heading: "Workspace",
        items: [
          {
            href: "/team",
            label: "Team & Access",
            icon: <Users className="h-[17px] w-[17px]" />,
          },
          {
            href: "/settings",
            label: "Settings & Masters",
            icon: <Settings className="h-[17px] w-[17px]" />,
          },
        ],
      },
    ],
    [renewalAlertCount]
  );

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return [
        { title: "YoY College Renewals (Dec–Feb)", sub: "Follow up last year's departments", href: "/colleges?tab=renewals" },
        { title: "Google-style Master Calendar", sub: "Create events, tasks & block time", href: "/work?tab=calendar" },
        { title: "Social Media Content Planner", sub: "Instagram, LinkedIn, YouTube pipeline", href: "/marketing?tab=content" },
        { title: "Course & Department Masters", sub: "Configure Excel, Power BI, SQL & more", href: "/settings" },
      ];
    }
    const items: { title: string; sub: string; href: string }[] = [];
    data.collegeDeals.forEach((d) => {
      if (`${d.collegeName} ${d.department} ${d.courseName}`.toLowerCase().includes(q)) {
        items.push({ title: `${d.collegeName} (${d.department})`, sub: `College Deal • ${d.courseName}`, href: "/colleges" });
      }
    });
    data.yoyRenewals.forEach((r) => {
      if (`${r.collegeName} ${r.department} ${r.lastYearCourse}`.toLowerCase().includes(q)) {
        items.push({
          title: `${r.collegeName} — ${MONTH_SHORT[r.lastYearMonth - 1]} ${r.lastYearYear}`,
          sub: `YoY Renewal • ${r.department}`,
          href: "/colleges?tab=renewals",
        });
      }
    });
    data.clientProjects.forEach((cp) => {
      if (`${cp.clientName} ${cp.projectTitle} ${cp.serviceType}`.toLowerCase().includes(q)) {
        items.push({ title: cp.projectTitle, sub: `Client Project • ${cp.clientName}`, href: "/projects" });
      }
    });
    data.corporateDeals.forEach((c) => {
      if (`${c.companyName} ${c.topic}`.toLowerCase().includes(q)) {
        items.push({ title: c.companyName, sub: `Corporate • ${c.topic}`, href: "/corporate" });
      }
    });
    data.tasks.forEach((t) => {
      if (t.title.toLowerCase().includes(q)) {
        items.push({ title: t.title, sub: `Task • Due ${formatShortDate(t.dueDate)}`, href: "/work" });
      }
    });
    data.socialContent.forEach((s) => {
      if (`${s.title} ${s.platform}`.toLowerCase().includes(q)) {
        items.push({ title: s.title, sub: `Social • ${s.platform} ${s.format}`, href: "/marketing?tab=content" });
      }
    });
    return items.slice(0, 8);
  }, [query, data]);

  const SidebarContent = (
    <div className="relative flex h-full flex-col overflow-hidden text-white">
      {/* Decorative organic waves at the bottom of the forest sidebar */}
      <svg
        viewBox="0 0 260 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="pointer-events-none absolute right-0 bottom-0 left-0 h-[210px] w-full opacity-90"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 120C45 92 92 145 148 110C198 78 232 95 260 72V220H0V120Z"
          fill="#1B665A"
          fillOpacity="0.45"
        />
        <path
          d="M0 158C60 126 125 182 192 144C224 126 244 132 260 124V220H0V158Z"
          fill="#268C83"
          fillOpacity="0.34"
        />
        <path
          d="M118 220C156 178 214 176 260 198V220H118Z"
          fill="#D97745"
          fillOpacity="0.72"
        />
        <path
          d="M0 202C52 178 106 206 146 220H0V202Z"
          fill="#1E5242"
          fillOpacity="0.65"
        />
      </svg>

      {/* Brand */}
      <Link
        href="/"
        onClick={() => setMobileOpen(false)}
        className="relative z-10 flex items-center gap-3 px-5 pt-6 pb-5"
      >
        <ThriveBarsLogo />
        <div className="leading-tight">
          <p className="text-[17px] font-semibold tracking-[-0.02em] text-white">
            Thrive
          </p>
          <p className="text-[13px] font-normal tracking-[-0.01em] text-[#D7E6DE]">
            Analytics
          </p>
        </div>
      </Link>

      {/* Nav Groups */}
      <nav className="relative z-10 flex-1 space-y-5 overflow-y-auto px-3.5 py-1">
        {navGroups.map((group, gi) => (
          <div key={gi} className="space-y-1">
            {group.heading && (
              <p className="px-3 pb-1 text-[10px] font-semibold tracking-[0.09em] text-[#B7CFC3]/60 uppercase">
                {group.heading}
              </p>
            )}
            {group.items.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "group relative flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-[13px] font-medium tracking-[-0.01em] transition-colors",
                    active
                      ? "text-[#133D31] font-semibold"
                      : "text-[#E1ECE6]/82 hover:bg-white/[0.08] hover:text-white"
                  )}
                >
                  {active && (
                    <m.span
                      layoutId="sidebar-active-pill"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-xl bg-[#DCECE4] shadow-[0_2px_10px_-2px_rgba(0,0,0,0.18)]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2.5">
                    <span
                      className={cn(
                        "flex items-center justify-center transition-colors",
                        active ? "text-[#133D31]" : "text-[#C6DDD2]/80 group-hover:text-white"
                      )}
                    >
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={cn(
                        "relative z-10 rounded-full px-2 py-0.5 text-[10px] font-semibold tabular",
                        active
                          ? "bg-[#174C3C]/15 text-[#133D31]"
                          : "bg-white/15 text-[#F6E4C5]"
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom YoY Renewal Window Card over Organic Waves */}
      <div className="relative z-10 p-3.5">
        <Link
          href="/colleges?tab=renewals"
          onClick={() => setMobileOpen(false)}
          className="group relative block rounded-2xl border border-[#E5B88B]/30 bg-gradient-to-br from-[#8B5535]/78 via-[#7C4B2E]/72 to-[#533827]/78 p-3.5 backdrop-blur-md transition-transform hover:-translate-y-0.5"
        >
          <div className="flex items-center gap-2 text-[12.5px] font-semibold text-[#FFF4E6]">
            <Flame className="h-4 w-4 text-[#F3B073]" />
            YoY Renewal Window
          </div>
          <p className="mt-1.5 pr-6 text-[11px] leading-relaxed text-[#F3E2CE]/90">
            {renewalAlertCount} college depts from Dec–Feb last year need follow-up now.
          </p>
          <span className="absolute right-3 bottom-3 flex h-6 w-6 items-center justify-center rounded-full bg-[#D97745] text-white shadow-sm transition-transform group-hover:translate-x-0.5">
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      </div>
    </div>
  );

  return (
    <LazyMotion features={loadMotionFeatures} strict>
    <MotionConfig reducedMotion="user">
      {isLoginRoute ? (
        <main className="min-h-screen w-full bg-[#F7F5EF]">{children}</main>
      ) : supabaseConfigured && (!authChecked || !authEmail) ? (
        <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[#F7F5EF]">
          <ThriveBarsLogo />
          <p className="mt-3 text-[12.5px] font-medium text-[#75847B]">
            {authChecked ? "Redirecting to sign in..." : "Checking session..."}
          </p>
        </div>
      ) : (
      <>
      <div className="relative flex min-h-screen bg-[#F7F5EF]">
        {/* Deep Forest Green Desktop Sidebar — Fixed Full Height */}
        <aside className="forest-sidebar fixed inset-y-0 left-0 z-30 hidden w-[244px] lg:block">
          {SidebarContent}
        </aside>

        {/* Mobile Sidebar Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <div className="fixed inset-0 z-50 flex lg:hidden">
              <m.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
                className="absolute inset-0 bg-[#0D261F]/45 backdrop-blur-xs"
              />
              <m.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", stiffness: 360, damping: 36 }}
                className="forest-sidebar relative z-10 h-full w-[264px]"
              >
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="absolute top-5 right-3 z-20 rounded-xl p-1.5 text-white/75 hover:bg-white/10 hover:text-white"
                  aria-label="Close navigation"
                >
                  <X className="h-5 w-5" />
                </button>
                {SidebarContent}
              </m.aside>
            </div>
          )}
        </AnimatePresence>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col lg:pl-[244px]">
          {/* Clean Integrated Topbar */}
          <header className="sticky top-0 z-30 border-b border-[#E8E5DA]/90 bg-[#F7F5EF]/88 px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3">
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  className="cursor-pointer rounded-xl p-2 text-[#1E2C27] hover:bg-[#E8E5DA]/60 lg:hidden"
                  aria-label="Open menu"
                >
                  <Menu className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="flex w-full max-w-[340px] cursor-pointer items-center gap-2.5 rounded-full border border-[#E6E2D6] bg-[#EFECE3]/80 px-4 py-2 text-[12.5px] font-medium text-[#75847B] transition-colors hover:border-[#D7D2C2] hover:bg-white"
                >
                  <Search className="h-3.5 w-3.5 shrink-0 text-[#75847B]" />
                  <span className="truncate">Search colleges, tasks, campaigns...</span>
                  <kbd className="ml-auto hidden rounded-md bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[#75847B] ring-1 ring-[#E8E5DA] sm:inline">
                    ⌘K
                  </kbd>
                </button>
              </div>

              <div className="flex items-center gap-2 sm:gap-2.5">
                {/* Supabase Sync / Sign In / Sign Out Pill */}
                {syncStatus === "live" ? (
                  <span
                    title={`Synced live to Supabase (${authEmail})`}
                    className="hidden items-center gap-1.5 rounded-full bg-[#E9F3EA] px-3 py-1.5 text-[11.5px] font-semibold text-[#174C3C] lg:inline-flex"
                  >
                    <Database className="h-3.5 w-3.5" />
                    Live DB
                  </span>
                ) : syncStatus === "setup_needed" ? (
                  <span
                    title="Run supabase/migrations/20261229000001_thrive_schema.sql in Supabase SQL Editor"
                    className="hidden items-center gap-1.5 rounded-full bg-[#FBF0DF] px-3 py-1.5 text-[11.5px] font-semibold text-[#9A4A22] lg:inline-flex"
                  >
                    <Database className="h-3.5 w-3.5" />
                    Run SQL Setup
                  </span>
                ) : syncStatus === "syncing" ? (
                  <span
                    title="Syncing workspace with Supabase..."
                    className="hidden items-center gap-1.5 rounded-full bg-[#E6F2F0] px-3 py-1.5 text-[11.5px] font-semibold text-[#1D6D66] lg:inline-flex"
                  >
                    <Database className="h-3.5 w-3.5 animate-pulse" />
                    Syncing...
                  </span>
                ) : authEmail ? (
                  <span
                    title={`Signed in as ${authEmail}`}
                    className="hidden items-center gap-1.5 rounded-full bg-[#E6F2F0] px-3 py-1.5 text-[11.5px] font-semibold text-[#1D6D66] lg:inline-flex"
                  >
                    {authEmail.split("@")[0]}
                  </span>
                ) : (
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#174C3C]/20 bg-[#174C3C] px-3 py-1.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-[#10372B]"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    Sign In
                  </Link>
                )}

                {/* Currency Pill */}
                <Link
                  href="/settings"
                  className="hidden items-center gap-1 rounded-full border border-[#E6E2D6] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#1E2C27] transition-colors hover:bg-[#FAF9F4] sm:inline-flex"
                  title="Change currency in Settings"
                >
                  {data.settings.currency}
                  <ChevronDown className="h-3 w-3 text-[#75847B]" />
                </Link>

                {/* Financials Pill */}
                <span
                  className={cn(
                    "hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold md:inline-flex",
                    canViewFinancials
                      ? "bg-[#E2EFE8] text-[#174C3C]"
                      : "bg-[#EFECE3] text-[#75847B]"
                  )}
                >
                  {canViewFinancials ? (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      Financials On
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" />
                      Financials Hidden
                    </>
                  )}
                </span>

                {/* Bell Notifications */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen((v) => !v);
                      setUserMenuOpen(false);
                    }}
                    className="relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E6E2D6] bg-white text-[#1E2C27] transition-colors hover:bg-[#FAF9F4]"
                    aria-label="Notifications"
                  >
                    <Bell className="h-4 w-4" />
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#D97745] ring-2 ring-white" hidden={renewalAlertCount === 0} />
                  </button>
                  <AnimatePresence>
                    {notifOpen && (
                      <>
                        <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} />
                        <m.div
                          initial={{ opacity: 0, y: 6, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 4, scale: 0.97 }}
                          transition={{ duration: 0.16 }}
                          className="glass-strong absolute right-0 z-40 mt-2 w-72 rounded-2xl p-3"
                        >
                          <p className="text-xs font-semibold text-[#1E2C27]">Alerts &amp; Reminders</p>
                          <div className="mt-2.5 space-y-2">
                            {renewalAlertCount > 0 ? (
                              <Link
                                href="/colleges?tab=renewals"
                                onClick={() => setNotifOpen(false)}
                                className="block rounded-xl bg-[#FBF0DF] p-2.5 text-[11.5px] text-[#7A441F] hover:brightness-97"
                              >
                                <strong>{renewalAlertCount} YoY renewals</strong> need outreach in Dec–Feb window.
                              </Link>
                            ) : (
                              <p className="rounded-xl bg-[#F7F5EF] p-3 text-center text-[11.5px] text-[#75847B]">
                                No pending alerts.
                              </p>
                            )}
                          </div>
                        </m.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>

                {/* User Preview Switcher */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen((v) => !v);
                      setNotifOpen(false);
                    }}
                    className="flex cursor-pointer items-center gap-2 rounded-full border border-[#E6E2D6] bg-white py-1 pr-2.5 pl-1 transition-all hover:bg-[#FAF9F4]"
                  >
                    <Avatar
                      initials={activeUser.avatarInitials}
                      color={activeUser.avatarColor}
                      size="sm"
                    />
                    <div className="hidden text-left sm:block">
                      <p className="text-[12px] font-semibold leading-none text-[#1E2C27]">
                        {activeUser.name}
                      </p>
                      <p className="mt-0.5 text-[10px] font-medium text-[#75847B] capitalize">
                        {activeUser.role}
                      </p>
                    </div>
                    <ChevronDown className="hidden h-3 w-3 text-[#75847B] sm:block" />
                  </button>

                  <AnimatePresence>
                    {userMenuOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-30"
                          onClick={() => setUserMenuOpen(false)}
                        />
                        <m.div
                          initial={{ opacity: 0, y: 6, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 4, scale: 0.97 }}
                          transition={{ duration: 0.16 }}
                          className="glass-strong absolute right-0 z-40 mt-2 w-72 rounded-2xl p-2"
                        >
                          <p className="px-2.5 pt-1.5 pb-1 text-[10px] font-semibold tracking-wider text-[#75847B] uppercase">
                            Preview as Team Member
                          </p>
                          <p className="px-2.5 pb-2 text-[11px] text-[#75847B]">
                            Test Admin vs Member financial visibility live.
                          </p>
                          <div className="space-y-1">
                            {data.team.length === 0 ? (
                              <p className="rounded-xl bg-[#F7F5EF] px-3 py-2.5 text-center text-[11px] text-[#75847B]">
                                No team profiles yet.
                              </p>
                            ) : (
                              data.team.map((m) => {
                              const selected = m.id === activeUser.id;
                              return (
                                <button
                                  key={m.id}
                                  type="button"
                                  onClick={() => {
                                    setActiveUser(m.id);
                                    setUserMenuOpen(false);
                                  }}
                                  className={cn(
                                    "flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors",
                                    selected
                                      ? "bg-[#174C3C] text-white"
                                      : "hover:bg-[#F7F5EF] text-[#1E2C27]"
                                  )}
                                >
                                  <Avatar
                                    initials={m.avatarInitials}
                                    color={m.avatarColor}
                                    size="sm"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate text-xs font-semibold">{m.name}</p>
                                    <p
                                      className={cn(
                                        "truncate text-[10px]",
                                        selected ? "text-[#DCECE4]" : "text-[#75847B]"
                                      )}
                                    >
                                      {m.role === "admin"
                                        ? "Admin • Full Access"
                                        : m.canViewFinancials
                                        ? "Member • Financials Allowed"
                                        : "Member • Financials Hidden"}
                                    </p>
                                  </div>
                                </button>
                              );
                            })
                            )}
                          </div>
                          {authEmail ? (
                            <button
                              type="button"
                              onClick={async () => {
                                setUserMenuOpen(false);
                                await signOut();
                                toast.success("Signed out");
                                router.push("/login");
                              }}
                              className="mt-2 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#F0D7D7] bg-[#F8ECEC] py-2 text-xs font-semibold text-[#944444] transition-colors hover:bg-[#F0D7D7]"
                            >
                              <LogOut className="h-3.5 w-3.5" />
                              Sign Out ({authEmail.split("@")[0]})
                            </button>
                          ) : (
                            <Link
                              href="/login"
                              onClick={() => setUserMenuOpen(false)}
                              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#174C3C] py-2 text-xs font-semibold text-white transition-colors hover:bg-[#10372B]"
                            >
                              <LogIn className="h-3.5 w-3.5" />
                              Sign In / Create Account
                            </Link>
                          )}
                        </m.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-5 pb-12 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>

      {/* Quick Search Modal */}
      <GlassModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Quick Jump & Search"
        subtitle="Jump across Colleges, YoY Renewals, Courses, Projects, Corporate & Social Planner"
      >
        <div className="space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#75847B]" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type college, course, task or campaign..."
              className="w-full rounded-xl border border-[#E8E5DA] bg-white py-2.5 pr-3.5 pl-10 text-sm text-[#1E2C27] focus:border-[#174C3C] focus:outline-none focus:ring-2 focus:ring-[#174C3C]/15"
            />
          </div>
          <div className="space-y-1.5">
            {searchResults.map((res, idx) => (
              <Link
                key={idx}
                href={res.href}
                onClick={() => {
                  setSearchOpen(false);
                  setQuery("");
                }}
                className="flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 transition-colors hover:bg-[#E9F3EA]"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#1E2C27]">{res.title}</p>
                  <p className="truncate text-xs text-[#75847B]">{res.sub}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#174C3C]" />
              </Link>
            ))}
          </div>
        </div>
      </GlassModal>
      </>
      )}

      <Toaster position="bottom-right" richColors />
    </MotionConfig>
    </LazyMotion>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  CalendarCheck,
  GraduationCap,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  Palette,
  Plug,
  Share2,
  ShieldCheck,
  Target,
  User,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { ThriveLogoPlaceholder } from "@/components/brand/ThriveLogoPlaceholder";
import { hasPermission } from "@/lib/rbac/matrix";
import type { ThriveModule, ThriveUserContext } from "@/lib/rbac/types";

interface NavItem {
  label: string;
  href: string;
  module: ThriveModule;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
  badge?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", module: "dashboard", icon: LayoutDashboard, iconColor: "text-indigo-600" },
  { label: "Organisations", href: "/crm/organisations", module: "crm", icon: Building2, iconColor: "text-emerald-600" },
  { label: "Contacts", href: "/crm/contacts", module: "crm", icon: Users, iconColor: "text-teal-600" },
  { label: "Leads", href: "/leads", module: "leads", icon: Target, iconColor: "text-sky-600" },
  { label: "Sales Pipeline", href: "/pipeline", module: "sales_pipeline", icon: Briefcase, iconColor: "text-blue-600" },
  { label: "Follow-ups", href: "/activities", module: "sales_pipeline", icon: CalendarCheck, iconColor: "text-amber-600" },
  { label: "Training BD", href: "/training-bd", module: "training_bd", icon: GraduationCap, iconColor: "text-orange-600" },
  { label: "Project BD", href: "/project-bd", module: "project_bd", icon: Wrench, iconColor: "text-cyan-600" },
  { label: "Campaigns", href: "/campaigns", module: "marketing", icon: Megaphone, iconColor: "text-violet-600" },
  { label: "Email Designer", href: "/email-designer", module: "marketing", icon: Palette, iconColor: "text-fuchsia-600" },
  { label: "Poster Studio", href: "/creatives", module: "marketing", icon: ImageIcon, iconColor: "text-pink-600" },
  { label: "Landing Pages", href: "/landing-pages", module: "marketing", icon: Globe, iconColor: "text-purple-600" },
  { label: "Social & Ads", href: "/social-ads", module: "marketing", icon: Share2, iconColor: "text-indigo-500" },
  { label: "Unified Inbox", href: "/inbox", module: "email_mailbox", icon: Mail, iconColor: "text-sky-500" },
  { label: "Analytics", href: "/analytics", module: "reports", icon: BarChart3, iconColor: "text-emerald-500" },
  { label: "Integrations", href: "/settings/integrations", module: "dashboard", icon: Plug, iconColor: "text-slate-600" },
  { label: "User & Role Admin", href: "/admin/users", module: "user_management", icon: ShieldCheck, iconColor: "text-rose-600" },
];

export function AppShell({
  user,
  children,
}: {
  user: ThriveUserContext;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleNav = NAV_ITEMS.filter((item) => hasPermission(user, item.module, "view"));

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200/80 bg-white/90 backdrop-blur md:flex">
        <div className="flex h-16 items-center border-b border-slate-200/80 px-5">
          <ThriveLogoPlaceholder />
        </div>
        <nav className="flex-1 space-y-1 p-3" aria-label="Main Navigation">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-sm shadow-indigo-500/20"
                    : "text-slate-600 hover:bg-indigo-50/60 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 ${active ? "text-white" : item.iconColor}`} />
                  {item.label}
                </span>
                {item.badge ? (
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-slate-200 p-4 text-[11px] text-slate-500">
          Manage Growth. Build Success.
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-50 flex w-64 flex-col bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
              <ThriveLogoPlaceholder />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="rounded-md p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {visibleNav.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 md:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-xs font-medium text-slate-500">
              Division: <strong className="text-slate-800">{user.division}</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Notifications"
              title="Notifications (M3/M5)"
              className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
            >
              <Bell className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5">
              <User className="h-4 w-4 text-slate-500" />
              <div className="hidden text-left text-xs sm:block">
                <div className="font-medium text-slate-800">{user.fullName}</div>
                <div className="text-[10px] text-slate-500">{user.role}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}

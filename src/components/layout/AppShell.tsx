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
  ChevronLeft,
  ChevronRight,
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
  group: "Overview" | "CRM & Sales" | "Divisions" | "Marketing" | "Admin";
}

const NAV_GROUPS: Array<NavItem["group"]> = [
  "Overview",
  "CRM & Sales",
  "Divisions",
  "Marketing",
  "Admin",
];

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", module: "dashboard", icon: LayoutDashboard, iconColor: "text-indigo-600", group: "Overview" },
  { label: "Organisations", href: "/crm/organisations", module: "crm", icon: Building2, iconColor: "text-emerald-600", group: "CRM & Sales" },
  { label: "Contacts", href: "/crm/contacts", module: "crm", icon: Users, iconColor: "text-teal-600", group: "CRM & Sales" },
  { label: "Leads", href: "/leads", module: "leads", icon: Target, iconColor: "text-sky-600", group: "CRM & Sales" },
  { label: "Sales Pipeline", href: "/pipeline", module: "sales_pipeline", icon: Briefcase, iconColor: "text-blue-600", group: "CRM & Sales" },
  { label: "Follow-ups", href: "/activities", module: "sales_pipeline", icon: CalendarCheck, iconColor: "text-amber-600", group: "CRM & Sales" },
  { label: "Training BD", href: "/training-bd", module: "training_bd", icon: GraduationCap, iconColor: "text-orange-600", group: "Divisions" },
  { label: "Project BD", href: "/project-bd", module: "project_bd", icon: Wrench, iconColor: "text-cyan-600", group: "Divisions" },
  { label: "Campaigns", href: "/campaigns", module: "marketing", icon: Megaphone, iconColor: "text-violet-600", group: "Marketing" },
  { label: "Email Designer", href: "/email-designer", module: "marketing", icon: Palette, iconColor: "text-fuchsia-600", group: "Marketing" },
  { label: "Poster Studio", href: "/creatives", module: "marketing", icon: ImageIcon, iconColor: "text-pink-600", group: "Marketing" },
  { label: "Landing Pages", href: "/landing-pages", module: "marketing", icon: Globe, iconColor: "text-purple-600", group: "Marketing" },
  { label: "Social & Ads", href: "/social-ads", module: "marketing", icon: Share2, iconColor: "text-indigo-500", group: "Marketing" },
  { label: "Unified Inbox", href: "/inbox", module: "email_mailbox", icon: Mail, iconColor: "text-sky-500", group: "Marketing" },
  { label: "Analytics", href: "/analytics", module: "reports", icon: BarChart3, iconColor: "text-emerald-500", group: "Admin" },
  { label: "Integrations", href: "/settings/integrations", module: "dashboard", icon: Plug, iconColor: "text-slate-600", group: "Admin" },
  { label: "User & Role Admin", href: "/admin/users", module: "user_management", icon: ShieldCheck, iconColor: "text-rose-600", group: "Admin" },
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
  const [collapsed, setCollapsed] = useState(false);

  const visibleNav = NAV_ITEMS.filter((item) => hasPermission(user, item.module, "view"));

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex min-h-screen text-slate-900">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden shrink-0 flex-col border-r border-slate-200/80 bg-white/95 backdrop-blur transition-all duration-200 md:flex ${
          collapsed ? "w-[74px]" : "w-64"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200/80 px-4">
          <ThriveLogoPlaceholder compact={collapsed} />
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav className="flex-1 space-y-4 overflow-y-auto p-3" aria-label="Main Navigation">
          {NAV_GROUPS.map((group) => {
            const items = visibleNav.filter((i) => i.group === group);
            if (items.length === 0) return null;
            return (
              <div key={group} className="space-y-1">
                {!collapsed ? (
                  <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {group}
                  </p>
                ) : null}
                {items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      className={`flex items-center rounded-xl px-3 py-2 text-sm font-medium transition ${
                        collapsed ? "justify-center" : "gap-2.5"
                      } ${
                        active
                          ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/20"
                          : "text-slate-600 hover:bg-indigo-50/70 hover:text-slate-900"
                      }`}
                    >
                      <Icon className={`h-4 w-4 shrink-0 ${active ? "text-white" : item.iconColor}`} />
                      {!collapsed ? <span>{item.label}</span> : null}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {!collapsed ? (
          <div className="border-t border-slate-200/80 p-4 text-[11px] font-medium text-slate-400">
            Manage Growth. Build Success.
          </div>
        ) : null}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-50 flex w-72 flex-col bg-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
              <ThriveLogoPlaceholder />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-4 overflow-y-auto p-3">
              {NAV_GROUPS.map((group) => {
                const items = visibleNav.filter((i) => i.group === group);
                if (items.length === 0) return null;
                return (
                  <div key={group} className="space-y-1">
                    <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      {group}
                    </p>
                    {items.map((item) => {
                      const Icon = item.icon;
                      const active = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium ${
                            active
                              ? "bg-indigo-600 text-white"
                              : "text-slate-700 hover:bg-indigo-50"
                          }`}
                        >
                          <Icon className={`h-4 w-4 ${active ? "text-white" : item.iconColor}`} />
                          {item.label}
                        </Link>
                      );
                    })}
                  </div>
                );
              })}
            </nav>
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur md:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-800 ring-1 ring-indigo-200/70">
              Division: <strong className="font-semibold">{user.division}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/activities"
              aria-label="Notifications"
              title="Follow-ups & Alerts"
              className="rounded-full p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-700"
            >
              <Bell className="h-4 w-4" />
            </Link>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-1.5">
              <User className="h-4 w-4 text-indigo-600" />
              <div className="hidden text-left text-xs sm:block">
                <div className="font-semibold text-slate-800">{user.fullName}</div>
                <div className="text-[10px] text-slate-500">{user.role}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700"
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

"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { m, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Lock,
  Mail,
  User,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  GraduationCap,
  Laptop,
  Briefcase,
  Building2,
  Megaphone,
  CalendarCheck2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { useThrive } from "@/lib/data/store";
import { EASE_PREMIUM, SPRING_SNAPPY } from "@/components/motion/primitives";
import { cn } from "@/lib/utils";

type AuthMode = "signin" | "signup" | "reset";

function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="3" y="18" width="5" height="10" rx="2.5" fill="#D97745" />
      <rect x="10.5" y="12" width="5" height="16" rx="2.5" fill="#E3934B" />
      <rect x="18" y="8" width="5" height="20" rx="2.5" fill="#D5A642" />
      <rect x="25.5" y="4" width="4.5" height="24" rx="2.25" fill="#EBC56B" />
    </svg>
  );
}

const WORKSPACE_PILLARS = [
  { label: "Colleges", icon: GraduationCap, tint: "bg-[#268C83]/25 text-[#9EE2DB]" },
  { label: "Courses", icon: Laptop, tint: "bg-[#EBC56B]/20 text-[#F7E09B]" },
  { label: "Projects", icon: Briefcase, tint: "bg-[#D97745]/25 text-[#F9C7AA]" },
  { label: "Corporate", icon: Building2, tint: "bg-white/14 text-[#E3EFE9]" },
  { label: "Marketing", icon: Megaphone, tint: "bg-[#D97745]/22 text-[#FAD2B9]" },
  { label: "Planner", icon: CalendarCheck2, tint: "bg-[#268C83]/22 text-[#B2E8E2]" },
];

export default function LoginPage() {
  const router = useRouter();
  const { refreshAuth, authEmail, signOut } = useThrive();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setErrorMsg(null);
    setNoticeMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setNoticeMsg(null);

    const supabase = createClient();
    if (!supabase) {
      setErrorMsg("Supabase environment variables are missing.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "signin") {
        const { data: authData, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        void refreshAuth(
          authData.user
            ? { id: authData.user.id, email: authData.user.email }
            : undefined
        );
        toast.success("Welcome back to Thrive");
        router.push("/");
      } else if (mode === "signup") {
        const { data: authData, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { name: name.trim() || email.split("@")[0] },
          },
        });
        if (error) throw error;
        if (authData.session && authData.user) {
          void refreshAuth({
            id: authData.user.id,
            email: authData.user.email,
          });
          toast.success("Account created — welcome to Thrive");
          router.push("/");
          return;
        }
        setNoticeMsg(
          "Account created. If email confirmation is enabled, verify your inbox before signing in."
        );
        setMode("signin");
        setPassword("");
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/login`,
        });
        if (error) throw error;
        setNoticeMsg("Password reset link sent. Please check your email inbox.");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Authentication failed";
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative grid min-h-screen w-full lg:grid-cols-12">
      {/* LEFT — Architectural Deep Forest Green Showcase */}
      <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0F352A] via-[#174C3C] to-[#0B261E] px-12 py-10 text-white lg:col-span-7 lg:flex xl:px-16 xl:py-12">
        {/* Subtle Architectural Grid Texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #FFFFFF 1px, transparent 1px), linear-gradient(to bottom, #FFFFFF 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />

        {/* Soft Ambient Accent Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#268C83]/25 blur-[90px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-24 h-72 w-72 rounded-full bg-[#D97745]/20 blur-[90px]"
        />

        {/* Sweeping Nordic Luxe Organic Waves */}
        <svg
          viewBox="0 0 800 320"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-[270px] w-full"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 150C120 102 248 196 392 146C532 98 656 116 800 66V320H0V150Z"
            fill="#1D665B"
            fillOpacity="0.45"
          />
          <path
            d="M0 212C156 164 294 242 468 188C608 144 714 164 800 132V320H0V212Z"
            fill="#268C83"
            fillOpacity="0.32"
          />
          <path
            d="M270 320C390 232 586 226 800 264V320H270Z"
            fill="#D97745"
            fillOpacity="0.72"
          />
          <path
            d="M0 264C122 232 252 276 376 320H0V264Z"
            fill="#D5A642"
            fillOpacity="0.28"
          />
        </svg>

        {/* Top Brand Row */}
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-3">
            <BrandMark size={36} />
            <div className="leading-tight">
              <p className="text-[19px] font-semibold tracking-[-0.025em] text-white">
                Thrive
              </p>
              <p className="text-[12.5px] font-normal text-[#C8DDD2]">Analytics</p>
            </div>
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-[11px] font-medium tracking-wide text-[#DCECE4]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#EBC56B]" />
            Team Workspace
          </span>
        </div>

        {/* Center Editorial Headline + Segment Constellation */}
        <m.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: EASE_PREMIUM }}
          className="relative z-10 my-auto max-w-xl py-10"
        >
          <p className="text-[11px] font-semibold tracking-[0.14em] text-[#EBC56B] uppercase">
            Operations &amp; Growth OS
          </p>
          <h1 className="mt-3 text-[40px] leading-[1.08] font-semibold tracking-[-0.035em] text-white xl:text-[46px]">
            Every training, project &amp; campaign in one calm rhythm.
          </h1>

          {/* Refined Translucent Pillar Grid */}
          <div className="mt-9 grid grid-cols-3 gap-2.5">
            {WORKSPACE_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center gap-2.5 rounded-2xl border border-white/12 bg-white/[0.06] px-3.5 py-3 backdrop-blur-sm transition-colors hover:bg-white/[0.1]"
                >
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl",
                      item.tint
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="truncate text-[12.5px] font-medium text-[#EEF5F1]">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </m.div>

        {/* Bottom Quiet Guarantee */}
        <div className="relative z-10 flex items-center justify-between text-[12px] text-[#E3EFE9]/90">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#EBC56B]" />
            Role-based access &amp; financial controls
          </span>
          <span className="text-[#FCE3C8]">First account becomes Admin</span>
        </div>
      </section>

      {/* RIGHT — Warm Ivory Editorial Auth Surface */}
      <section className="relative flex flex-col justify-between bg-[#FAF9F4] px-6 py-8 sm:px-10 lg:col-span-5 lg:px-12 xl:px-16">
        {/* Subtle Warm Corner Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 65% 50% at 100% 0%, rgba(217, 119, 69, 0.08), transparent 65%), radial-gradient(ellipse 55% 45% at 0% 100%, rgba(23, 76, 60, 0.06), transparent 65%)",
          }}
        />

        {/* Top Bar (Mobile Logo + Back Link) */}
        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5 lg:invisible">
            <BrandMark size={30} />
            <div className="leading-tight">
              <p className="text-[16px] font-semibold tracking-[-0.02em] text-[#1E2C27]">
                Thrive
              </p>
              <p className="text-[11px] text-[#75847B]">Analytics</p>
            </div>
          </Link>

          {(authEmail || !getSupabaseConfig().isConfigured) && (
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E2D6] bg-white px-3.5 py-1.5 text-[12px] font-medium text-[#55665D] shadow-[0_1px_2px_rgba(23,44,39,0.03)] transition-all hover:border-[#CFC9B8] hover:text-[#174C3C]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Workspace
            </Link>
          )}
        </div>

        {/* Center Auth Form */}
        <m.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, ease: EASE_PREMIUM }}
          className="relative z-10 mx-auto my-auto w-full max-w-[400px] py-10"
        >
          <div className="mb-7">
            <h2 className="text-[28px] font-semibold tracking-[-0.03em] text-[#1E2C27]">
              {authEmail
                ? "You're signed in"
                : mode === "signin"
                ? "Welcome back"
                : mode === "signup"
                ? "Create your account"
                : "Reset password"}
            </h2>
            <p className="mt-1.5 text-[13.5px] text-[#75847B]">
              {authEmail
                ? `Active session for ${authEmail}.`
                : mode === "signin"
                ? "Sign in to access your Thrive workspace."
                : mode === "signup"
                ? "Set up your team profile in seconds."
                : "Enter your email to receive a reset link."}
            </p>
          </div>

          {authEmail ? (
            <div className="space-y-3 rounded-2xl border border-[#DFDAD0] bg-white p-5 shadow-[0_6px_20px_-10px_rgba(23,44,39,0.12)]">
              <div className="flex items-center gap-3 rounded-xl bg-[#E9F3EA] px-3.5 py-3 text-[13px] font-medium text-[#174C3C]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span className="truncate">{authEmail}</span>
              </div>
              <Link
                href="/"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#174C3C] to-[#1E624E] py-3 text-[13.5px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(23,76,60,0.65)] transition-all hover:brightness-105"
              >
                <span>Open Workspace</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                disabled={signingOut}
                onClick={async () => {
                  setSigningOut(true);
                  await signOut();
                  setSigningOut(false);
                  toast.success("Signed out");
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#EED3D3] bg-[#F9EDED] py-2.5 text-[13px] font-semibold text-[#944444] transition-colors hover:bg-[#F3DCDC] disabled:opacity-60"
              >
                {signingOut ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Signing out...</span>
                  </>
                ) : (
                  <span>Sign Out</span>
                )}
              </button>
            </div>
          ) : (
          <>
          {/* Mode Switcher */}
          {mode !== "reset" && (
            <div className="mb-6 inline-flex w-full rounded-xl border border-[#E8E5DA] bg-[#F1EEE5] p-1">
              {(["signin", "signup"] as const).map((key) => {
                const active = mode === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => switchMode(key)}
                    className={cn(
                      "relative flex-1 cursor-pointer rounded-lg py-2 text-[13px] font-medium transition-colors",
                      active ? "font-semibold text-[#1E2C27]" : "text-[#75847B] hover:text-[#1E2C27]"
                    )}
                  >
                    {active && (
                      <m.span
                        layoutId="auth-mode-pill"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 rounded-lg bg-white shadow-[0_1px_4px_rgba(23,44,39,0.08)] ring-1 ring-[#E8E5DA]"
                      />
                    )}
                    <span className="relative z-10">
                      {key === "signin" ? "Sign In" : "Create Account"}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Inline Error / Success Banner */}
          <AnimatePresence mode="wait">
            {errorMsg && (
              <m.div
                key="error"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#EED3D3] bg-[#F9EDED] px-3.5 py-2.5 text-[12.5px] font-medium text-[#944444]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </m.div>
            )}
            {noticeMsg && (
              <m.div
                key="notice"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#CBE0CE] bg-[#E9F3EA] px-3.5 py-2.5 text-[12.5px] font-medium text-[#174C3C]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{noticeMsg}</span>
              </m.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence initial={false}>
              {mode === "signup" && (
                <m.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <label className="block space-y-1.5 pb-0.5">
                    <span className="block text-[10.5px] font-semibold tracking-[0.06em] text-[#5C6D64] uppercase">
                      Full Name
                    </span>
                    <div className="relative">
                      <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#93A098]" />
                      <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ajay Thomas"
                        autoComplete="name"
                        className="w-full rounded-xl border border-[#DFDAD0] bg-white py-3 pr-3.5 pl-10 text-[13.5px] font-medium text-[#1E2C27] placeholder:font-normal placeholder:text-[#9AA69E] shadow-[0_1px_2px_rgba(23,44,39,0.03)] transition-all hover:border-[#CBC5B4] focus:border-[#174C3C] focus:outline-none focus:ring-3 focus:ring-[#174C3C]/12"
                        required
                      />
                    </div>
                  </label>
                </m.div>
              )}
            </AnimatePresence>

            <label className="block space-y-1.5">
              <span className="block text-[10.5px] font-semibold tracking-[0.06em] text-[#5C6D64] uppercase">
                Work Email
              </span>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#93A098]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  autoComplete="email"
                  className="w-full rounded-xl border border-[#DFDAD0] bg-white py-3 pr-3.5 pl-10 text-[13.5px] font-medium text-[#1E2C27] placeholder:font-normal placeholder:text-[#9AA69E] shadow-[0_1px_2px_rgba(23,44,39,0.03)] transition-all hover:border-[#CBC5B4] focus:border-[#174C3C] focus:outline-none focus:ring-3 focus:ring-[#174C3C]/12"
                  required
                />
              </div>
            </label>

            {mode !== "reset" && (
              <label className="block space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10.5px] font-semibold tracking-[0.06em] text-[#5C6D64] uppercase">
                    Password
                  </span>
                  {mode === "signin" && (
                    <button
                      type="button"
                      onClick={() => switchMode("reset")}
                      className="cursor-pointer text-[11.5px] font-medium text-[#268C83] transition-colors hover:text-[#174C3C] hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#93A098]" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    autoComplete={mode === "signin" ? "current-password" : "new-password"}
                    minLength={6}
                    className="w-full rounded-xl border border-[#DFDAD0] bg-white py-3 pr-11 pl-10 text-[13.5px] font-medium text-[#1E2C27] placeholder:font-normal placeholder:text-[#9AA69E] shadow-[0_1px_2px_rgba(23,44,39,0.03)] transition-all hover:border-[#CBC5B4] focus:border-[#174C3C] focus:outline-none focus:ring-3 focus:ring-[#174C3C]/12"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#75847B] transition-colors hover:bg-[#F0EDE4] hover:text-[#174C3C]"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </label>
            )}

            <button
              type="submit"
              disabled={loading}
              className="group mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#174C3C] to-[#1E624E] py-3 text-[13.5px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(23,76,60,0.65),0_2px_4px_rgba(23,44,39,0.16)] transition-all hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>
                    {mode === "signin"
                      ? "Signing in..."
                      : mode === "signup"
                      ? "Creating account..."
                      : "Sending link..."}
                  </span>
                </>
              ) : (
                <>
                  <span>
                    {mode === "signin"
                      ? "Sign In to Thrive"
                      : mode === "signup"
                      ? "Create Account"
                      : "Send Reset Link"}
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          </form>

          {mode === "reset" && (
            <button
              type="button"
              onClick={() => switchMode("signin")}
              className="mt-4 flex w-full cursor-pointer items-center justify-center gap-1.5 text-[12.5px] font-medium text-[#75847B] hover:text-[#174C3C]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Sign In
            </button>
          )}
          </>
          )}
        </m.div>

        {/* Bottom Quiet Meta */}
        <div className="relative z-10 flex items-center justify-between border-t border-[#E8E5DA]/80 pt-4 text-[11.5px] text-[#75847B]">
          <span>Thrive Analytics</span>
          <span>Secured Workspace</span>
        </div>
      </section>
    </div>
  );
}

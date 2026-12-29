"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Lock, Mail, User, ArrowRight, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useThrive } from "@/lib/data/store";
import { AnimatedTabs } from "@/components/motion/primitives";
import { Button, Field, Input } from "@/components/ui/glass";

export default function LoginPage() {
  const router = useRouter();
  const { refreshAuth } = useThrive();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) {
      toast.error("Supabase environment variables are missing.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        await refreshAuth();
        toast.success("Signed in — syncing live workspace!");
        router.push("/");
      } else {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { name: name.trim() || email.split("@")[0] },
          },
        });
        if (error) throw error;
        toast.success(
          "Account created! Check your email if confirmation is enabled, or sign in."
        );
        setMode("signin");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Authentication failed";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-4xl items-center justify-center py-6">
      <div className="grid w-full overflow-hidden rounded-[24px] border border-[#DDD8CB] bg-[#FAF9F4] shadow-[0_30px_70px_-20px_rgba(11,34,27,0.28)] md:grid-cols-12">
        {/* Deep Forest Green Brand Panel */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#134033] via-[#174C3C] to-[#0E3228] p-8 text-white md:col-span-5 flex flex-col justify-between">
          <svg
            viewBox="0 0 320 220"
            fill="none"
            className="pointer-events-none absolute right-0 bottom-0 left-0 h-[180px] w-full opacity-90"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M0 110C70 80 140 145 215 100C260 72 295 88 320 68V220H0V110Z" fill="#268C83" fillOpacity="0.45" />
            <path d="M120 220C180 165 250 165 320 190V220H120Z" fill="#D97745" fillOpacity="0.82" />
            <path d="M0 196C75 170 145 204 205 220H0V196Z" fill="#D5A642" fillOpacity="0.38" />
          </svg>

          <div className="relative z-10">
            <div className="flex items-center gap-3">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                <rect x="3" y="18" width="5" height="10" rx="2.5" fill="#D97745" />
                <rect x="10.5" y="12" width="5" height="16" rx="2.5" fill="#E3934B" />
                <rect x="18" y="8" width="5" height="20" rx="2.5" fill="#D5A642" />
                <rect x="25.5" y="4" width="4.5" height="24" rx="2.25" fill="#EBC56B" />
              </svg>
              <div>
                <p className="text-[18px] font-semibold leading-none text-white">Thrive</p>
                <p className="text-[12.5px] text-[#CDE0D6]">Analytics</p>
              </div>
            </div>
            <h1 className="mt-10 text-2xl font-semibold tracking-[-0.025em] text-white">
              Team Workspace Sign In
            </h1>
            <p className="mt-2.5 text-[13px] leading-relaxed text-[#CDE0D6]/90">
              Sync Colleges, Courses, Client Projects, Corporate Trainings, Marketing &amp; Daily Planners live via Supabase.
            </p>
          </div>

          <p className="relative z-10 mt-10 text-[11px] font-medium text-[#EBC56B]">
            First account automatically becomes Admin.
          </p>
        </div>

        {/* Form Card */}
        <div className="p-7 sm:p-9 md:col-span-7">
          <div className="mb-6 flex items-center justify-between gap-2">
            <AnimatedTabs<"signin" | "signup">
              layoutId="login-mode-tabs"
              accentClass="from-[#174C3C] to-[#268C83]"
              value={mode}
              onChange={setMode}
              options={[
                { value: "signin", label: "Sign In" },
                { value: "signup", label: "Create Account" },
              ]}
            />
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-[12px] font-medium text-[#75847B] hover:text-[#174C3C]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <Field label="Full Name">
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#93A098]" />
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="pl-9"
                    required
                  />
                </div>
              </Field>
            )}

            <Field label="Work Email">
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#93A098]" />
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="pl-9"
                  required
                />
              </div>
            </Field>

            <Field label="Password">
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#93A098]" />
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  minLength={6}
                  className="pl-9"
                  required
                />
              </div>
            </Field>

            <Button type="submit" disabled={loading} className="mt-2 w-full">
              {loading
                ? "Please wait..."
                : mode === "signin"
                ? "Sign In to Thrive"
                : "Create Workspace Account"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

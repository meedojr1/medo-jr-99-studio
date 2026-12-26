"use client";

/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, Eye, EyeOff, Globe, Lock, Loader2, Moon, Sun } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";

export function AdminLogin() {
  const { t, isAr, toggleLang, theme, toggleTheme } = useApp();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!password) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
        cache: "no-store",
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(res.status === 401 ? t("login_error") : data.error ?? t("error_generic"));
        setLoading(false);
        return;
      }
      setPassword("");
      router.refresh();
    } catch {
      setError(t("error_generic"));
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden px-5 py-12">
      {/* Full-screen background with dark overlay */}
      <div className="absolute inset-0 -z-10">
        <img src="/images/admin-bg.jpg" alt="" aria-hidden="true" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-black/80 backdrop-blur-[3px]" />
        <div className="grid-bg absolute inset-0 opacity-25" />
        <div className="orb -top-24 start-[-5rem] h-80 w-80 bg-gold/35" />
        <div className="orb bottom-[-6rem] end-[-4rem] h-80 w-80 bg-yellow-600/30" style={{ animationDelay: "-7s" }} />
      </div>

      <div className="absolute end-5 top-5 flex items-center gap-2 sm:end-8 sm:top-8">
        <button
          type="button"
          onClick={toggleLang}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 text-xs font-semibold text-white backdrop-blur-md transition hover:border-gold/60"
        >
          <Globe className="h-4 w-4 text-gold" />
          {t("lang_switch")}
        </button>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? t("theme_to_light") : t("theme_to_dark")}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white backdrop-blur-md transition hover:border-gold/60"
        >
          {theme === "dark" ? <Sun className="h-4 w-4 text-gold" /> : <Moon className="h-4 w-4 text-gold" />}
        </button>
      </div>

      <div className="fade-up relative w-full max-w-md rounded-[2rem] border border-gold/25 bg-white/[0.06] p-8 text-white shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] backdrop-blur-2xl sm:p-10">
        <div className="absolute inset-x-10 -top-px h-px bg-gradient-to-r from-transparent via-gold to-transparent" />

        <div className="flex flex-col items-center gap-5 text-center">
          <div className="gold-btn gold-glow flex h-20 w-20 items-center justify-center rounded-full">
            <Lock className="h-9 w-9" strokeWidth={2.2} />
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="gold-text text-3xl font-extrabold tracking-tight">{t("login_title")}</h1>
            <p className="text-sm text-white/60">
              {isAr ? "MEDO JR 99 · لوحة الإدارة" : "MEDO JR 99 · Admin Console"}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-6">
          <label className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-white/70">{t("login_password")}</span>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                required
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-5 py-4 pe-12 text-base text-white outline-none transition placeholder:text-white/30 focus:border-gold/70 focus:bg-white/10 focus:shadow-[0_0_30px_-8px_rgba(212,175,55,0.7)]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? t("login_hide") : t("login_show")}
                className="absolute end-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-white/60 transition hover:text-gold"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </label>

          {error ? (
            <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-center text-sm text-red-300">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading || !password}
            className="gold-btn flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-base font-bold"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
            {loading ? t("login_submitting") : t("login_submit")}
          </button>
        </form>

        <Link href="/" className="mt-8 inline-flex w-full items-center justify-center gap-2 text-sm text-white/60 transition hover:text-gold">
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          {t("login_back")}
        </Link>
      </div>
    </div>
  );
}

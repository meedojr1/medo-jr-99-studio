import { useState, type FormEvent } from "react";
import { LuArrowLeft, LuEye, LuEyeOff, LuLock, LuShieldCheck } from "react-icons/lu";
import { api, getMode } from "@/lib/api";
import { navigate, useApp } from "@/lib/store";
import { Spinner } from "@/components/ui";
import { cn } from "@/utils/cn";

interface Props {
  onAuthenticated: () => void;
  notice?: string | null;
}

export default function AdminLogin({ onAuthenticated, notice }: Props) {
  const { t, isRtl } = useApp();
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(0);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!password) {
      setError(t("admin.login.required"));
      setShake((s) => s + 1);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await api.login(password);
      setPassword("");
      onAuthenticated();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("common.error"));
      setShake((s) => s + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-theme="dark" className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#050505] px-5 py-16 text-[var(--ink)]">
      {/* Full-screen background image + dark overlay */}
      <div
        aria-hidden
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url(/images/admin-bg.jpg)" }}
      />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/70 to-black/95" />
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.7)_75%)]" />
      <div aria-hidden className="grid-bg absolute inset-0 opacity-30" />

      <div className="relative w-full max-w-md animate-fade-up" dir={isRtl ? "rtl" : "ltr"}>
        <div
          key={shake}
          className={cn(
            "glass-strong relative overflow-hidden rounded-[2rem] p-8 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] sm:p-10",
            shake > 0 && error && "animate-[shake_0.5s_ease]"
          )}
        >
          <div className="pointer-events-none absolute -top-24 start-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-gold/20 blur-3xl" />
          <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-gold to-transparent" />

          <div className="relative flex flex-col items-center text-center">
            <div className="relative flex h-20 w-20 items-center justify-center">
              <span className="absolute inset-0 animate-pulse-gold rounded-full border border-gold/40" />
              <span className="absolute inset-2 rounded-full border border-dashed border-gold/30 animate-spin-slow" />
              <span className="flex h-14 w-14 items-center justify-center rounded-full gold-gradient shadow-[0_0_40px_var(--gold-glow)]">
                <LuLock className="h-6 w-6 text-black" />
              </span>
            </div>
            <h1 className="mt-6 font-display text-3xl font-bold">
              <span className="gold-text">{t("admin.login.title")}</span>
            </h1>
            <p className="mt-2 text-xs uppercase tracking-[0.3em] text-ink-muted">{t("admin.login.subtitle")}</p>
          </div>

          {notice && (
            <p className="relative mt-6 rounded-2xl border border-gold/30 bg-gold/10 px-4 py-3 text-center text-sm text-gold-light">
              {notice}
            </p>
          )}

          <form onSubmit={submit} className="relative mt-8 space-y-5" noValidate>
            <div>
              <label htmlFor="admin-password" className="mb-2 block text-sm font-medium text-ink-muted">
                {t("admin.login.password")}
              </label>
              <div className="relative">
                <LuLock className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gold/80" />
                <input
                  id="admin-password"
                  name="password"
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  inputMode="numeric"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={t("admin.login.placeholder")}
                  disabled={loading}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "login-error" : undefined}
                  className={cn("field ps-11 pe-12 tracking-[0.3em]", error && "border-red-500/60")}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? t("admin.login.hide") : t("admin.login.show")}
                  className="absolute end-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted transition-colors hover:text-gold"
                >
                  {show ? <LuEyeOff className="h-4 w-4" /> : <LuEye className="h-4 w-4" />}
                </button>
              </div>
              {error && (
                <p id="login-error" role="alert" className="toast-in mt-3 text-sm text-red-400">
                  {error}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-gold group flex w-full items-center justify-center gap-3 rounded-full py-3.5 text-sm font-bold tracking-wide"
            >
              {loading ? (
                <>
                  <Spinner />
                  {t("admin.login.checking")}
                </>
              ) : (
                <>
                  <LuShieldCheck className="h-4 w-4 transition-transform duration-500 group-hover:scale-110" />
                  {t("admin.login.submit")}
                </>
              )}
            </button>

            {getMode() === "local" && (
              <p className="text-center text-[11px] leading-relaxed text-ink-muted/80">{t("admin.login.localNote")}</p>
            )}
          </form>

          <div className="relative mt-8 text-center">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-2 text-xs text-ink-muted transition-colors hover:text-gold-light"
            >
              <LuArrowLeft className={cn("h-3.5 w-3.5", isRtl && "rotate-180")} />
              {t("admin.login.back")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { LuGlobe, LuMenu, LuMoon, LuSun, LuX } from "react-icons/lu";
import { cn } from "@/utils/cn";
import { navigate, scrollToId, useApp } from "@/lib/store";
import type { TKey } from "@/lib/i18n";

const LINKS: { id: string; key: TKey }[] = [
  { id: "projects", key: "nav.projects" },
  { id: "featured", key: "nav.featured" },
  { id: "about", key: "nav.about" },
  { id: "services", key: "nav.services" },
  { id: "technologies", key: "nav.tech" },
  { id: "contact", key: "nav.contact" },
];

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <a
      href="/"
      onClick={(e) => {
        e.preventDefault();
        navigate("/");
      }}
      className="group inline-flex items-center gap-3"
      aria-label="MEDO JR 99 — Home"
    >
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl gold-gradient shadow-[0_0_24px_var(--gold-glow)] transition-transform duration-500 group-hover:rotate-6">
        <span className="font-display text-sm font-bold text-black">99</span>
      </span>
      {!compact && (
        <span className="font-display text-lg font-semibold tracking-[0.18em]">
          MEDO <span className="gold-text">JR 99</span>
        </span>
      )}
    </a>
  );
}

export default function Navbar() {
  const { t, lang, toggleLang, theme, toggleTheme, isRtl } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? (window.scrollY / max) * 100 : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    setTimeout(() => scrollToId(id), 60);
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        scrolled ? "py-3" : "py-5"
      )}
    >
      <div
        className={cn(
          "mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-2xl px-4 py-2.5 transition-all duration-500 sm:px-6",
          scrolled ? "glass-strong mx-3 shadow-[0_20px_50px_-25px_rgba(0,0,0,0.6)] sm:mx-auto" : "bg-transparent"
        )}
      >
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {LINKS.map((l) => (
            <button
              key={l.id}
              onClick={() => go(l.id)}
              className="group relative rounded-full px-4 py-2 text-sm text-ink-muted transition-colors duration-300 hover:text-ink"
            >
              {t(l.key)}
              <span className="absolute inset-x-4 -bottom-0.5 h-px origin-center scale-x-0 bg-gradient-to-r from-transparent via-gold to-transparent transition-transform duration-500 group-hover:scale-x-100" />
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleLang}
            aria-label={t("nav.toggleLang")}
            className="glass flex h-10 items-center gap-2 rounded-full px-3.5 text-xs font-semibold tracking-wide transition-all duration-300 hover:border-gold/50 hover:text-gold-light"
          >
            <LuGlobe className="h-4 w-4 text-gold" />
            <span>{lang === "en" ? "عربي" : "EN"}</span>
          </button>
          <button
            onClick={toggleTheme}
            aria-label={t("nav.toggleTheme")}
            className="glass flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300 hover:rotate-12 hover:border-gold/50"
          >
            {theme === "dark" ? <LuSun className="h-4 w-4 text-gold" /> : <LuMoon className="h-4 w-4 text-gold-dark" />}
          </button>
          <button
            onClick={() => setOpen((o) => !o)}
            aria-label={t("nav.menu")}
            aria-expanded={open}
            className="glass flex h-10 w-10 items-center justify-center rounded-full lg:hidden"
          >
            {open ? <LuX className="h-5 w-5" /> : <LuMenu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={cn(
          "mx-3 mt-2 overflow-hidden rounded-2xl transition-all duration-500 lg:hidden",
          open ? "max-h-[32rem] opacity-100" : "pointer-events-none max-h-0 opacity-0"
        )}
      >
        <div className="glass-strong flex flex-col gap-1 p-3">
          <button
            onClick={() => {
              setOpen(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="rounded-xl px-4 py-3 text-start text-sm text-ink-muted hover:bg-glass hover:text-ink"
          >
            {t("nav.home")}
          </button>
          {LINKS.map((l) => (
            <button
              key={l.id}
              onClick={() => go(l.id)}
              className="rounded-xl px-4 py-3 text-start text-sm text-ink-muted transition-colors hover:bg-glass hover:text-gold-light"
            >
              {t(l.key)}
            </button>
          ))}
          <button
            onClick={() => {
              setOpen(false);
              navigate("/admin");
            }}
            className="rounded-xl px-4 py-3 text-start text-sm text-ink-muted hover:bg-glass hover:text-gold-light"
          >
            {t("footer.admin")}
          </button>
          <span className="sr-only">{isRtl ? "قائمة التنقل" : "Navigation menu"}</span>
        </div>
      </div>

      {/* Scroll progress */}
      <div className="absolute inset-x-0 bottom-0 h-px overflow-hidden">
        <div
          className="h-full origin-left bg-gradient-to-r rtl:origin-right from-gold-dark via-gold to-gold-light"
          style={{ width: `${progress}%` }}
        />
      </div>
    </header>
  );
}

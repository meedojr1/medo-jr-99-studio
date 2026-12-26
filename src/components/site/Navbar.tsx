"use client";

import { useEffect, useState } from "react";
import { Globe, Menu, Moon, Sun, X } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import type { TKey } from "@/lib/i18n";

const LINKS: { href: string; key: TKey }[] = [
  { href: "#projects", key: "nav_projects" },
  { href: "#about", key: "nav_about" },
  { href: "#technologies", key: "nav_tech" },
  { href: "#services", key: "nav_services" },
  { href: "#contact", key: "nav_contact" },
];

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <span className="gold-btn flex h-10 w-10 items-center justify-center rounded-xl text-sm font-black tracking-tight">
        M99
      </span>
      {compact ? null : (
        <span className="flex flex-col leading-none">
          <span className="gold-text text-base font-extrabold tracking-[0.12em]">MEDO JR 99</span>
          <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.28em] text-muted">
            Imagine. Create. Develop.
          </span>
        </span>
      )}
    </span>
  );
}

export function Navbar() {
  const { t, lang, toggleLang, theme, toggleTheme } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled ? "glass-nav py-2" : "bg-transparent py-4"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <a href="#top" aria-label="MEDO JR 99" onClick={() => setOpen(false)}>
          <Logo />
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="relative rounded-full px-4 py-2 text-sm font-medium text-muted transition-colors duration-300 hover:text-fg after:absolute after:bottom-1 after:start-4 after:end-4 after:h-px after:origin-center after:scale-x-0 after:bg-gold after:transition-transform after:duration-500 hover:after:scale-x-100"
              >
                {t(link.key)}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLang}
            aria-label="Toggle language"
            className="ghost-btn flex h-10 items-center gap-2 rounded-full px-3 text-xs font-semibold"
          >
            <Globe className="h-4 w-4 text-gold" />
            <span>{t("lang_switch")}</span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? t("theme_to_light") : t("theme_to_dark")}
            title={theme === "dark" ? t("theme_to_light") : t("theme_to_dark")}
            className="ghost-btn flex h-10 w-10 items-center justify-center rounded-full"
          >
            {theme === "dark" ? <Sun className="h-4 w-4 text-gold" /> : <Moon className="h-4 w-4 text-gold" />}
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? t("nav_close_menu") : t("nav_open_menu")}
            aria-expanded={open}
            className="ghost-btn flex h-10 w-10 items-center justify-center rounded-full lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <div
        className={`glass-nav overflow-hidden transition-all duration-500 lg:hidden ${
          open ? "max-h-[420px] opacity-100" : "max-h-0 border-transparent opacity-0"
        }`}
      >
        <ul className="flex flex-col gap-1 px-5 py-4" dir={lang === "ar" ? "rtl" : "ltr"}>
          {LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                className="block rounded-xl px-4 py-3 text-base font-medium text-fg transition-colors hover:bg-gold/10 hover:text-gold"
              >
                {t(link.key)}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}

"use client";

import { ArrowRight, ChevronDown } from "lucide-react";
import { useRef, type MouseEvent } from "react";
import { useApp } from "@/components/providers/AppProviders";

/* eslint-disable @next/next/no-img-element */

export function Hero() {
  const { t, isAr } = useApp();
  const sectionRef = useRef<HTMLElement>(null);

  // Cursor-following spotlight (updates CSS variables only, no re-render).
  const handleMove = (event: MouseEvent<HTMLElement>) => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    el.style.setProperty("--my", `${event.clientY - rect.top}px`);
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      onMouseMove={handleMove}
      className="spotlight relative flex min-h-dvh items-center overflow-hidden pt-28 pb-20 sm:pt-32"
    >
      {/* Background layers */}
      <div className="absolute inset-0 -z-10">
        <img
          src="/images/hero-bg.jpg"
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover opacity-25 dark:opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-bg/40 via-bg/70 to-bg" />
        <div className="grid-bg absolute inset-0 opacity-60" />
        <div className="orb -top-32 start-[-6rem] h-[28rem] w-[28rem] bg-gold/40" />
        <div
          className="orb top-1/3 end-[-8rem] h-[24rem] w-[24rem] bg-amber-300/25"
          style={{ animationDelay: "-6s" }}
        />
        <div
          className="orb bottom-[-8rem] start-1/3 h-[20rem] w-[20rem] bg-yellow-600/25"
          style={{ animationDelay: "-11s" }}
        />
      </div>

      <div className="mx-auto grid w-full max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.25fr_1fr]">
        <div className="flex flex-col items-start gap-7 text-start">
          <span className="fade-up glass inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            <span className="pulse-dot h-2 w-2 rounded-full bg-gold shadow-[0_0_12px_rgba(212,175,55,0.9)]" />
            {t("tagline")}
          </span>

          <h1
            className={`fade-up delay-1 gold-text font-black leading-[0.95] tracking-tight text-[15vw] sm:text-7xl md:text-8xl lg:text-[7.5rem] ${
              isAr ? "" : "uppercase"
            }`}
          >
            {t("hero_title")}
          </h1>

          <h2 className="fade-up delay-2 text-xl font-semibold text-fg/90 sm:text-2xl md:text-3xl">
            {t("hero_subtitle")}
          </h2>

          <p className="fade-up delay-3 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            {t("hero_intro")}
          </p>

          <div className="fade-up delay-4 flex flex-wrap items-center gap-4 pt-2">
            <a
              href="#projects"
              className="gold-btn group inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold sm:text-base"
            >
              {t("hero_cta_projects")}
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </a>
            <a
              href="#about"
              className="ghost-btn inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-bold sm:text-base"
            >
              {t("hero_cta_about")}
            </a>
          </div>
        </div>

        {/* Decorative emblem */}
        <div className="fade-up delay-3 relative mx-auto hidden aspect-square w-full max-w-[420px] items-center justify-center lg:flex">
          <div className="ring-spin absolute inset-0 rounded-full border border-dashed border-gold/40" />
          <div
            className="ring-spin absolute inset-8 rounded-full border border-gold/20"
            style={{ animationDirection: "reverse", animationDuration: "32s" }}
          />
          <div className="absolute inset-16 rounded-full bg-gradient-to-br from-gold/25 via-transparent to-transparent blur-2xl" />
          <div className="glass gold-glow relative flex h-56 w-56 flex-col items-center justify-center gap-2 rounded-[2.5rem]">
            <span className="gold-text text-6xl font-black tracking-tight">99</span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.35em] text-muted">
              Digital Studio
            </span>
          </div>
          <div className="glass absolute -start-2 top-10 rounded-2xl px-4 py-2.5 text-xs font-semibold text-fg shadow-xl">
            &lt;/&gt; Next.js
          </div>
          <div className="glass absolute -end-2 bottom-16 rounded-2xl px-4 py-2.5 text-xs font-semibold text-fg shadow-xl">
            ✦ Responsive
          </div>
        </div>
      </div>

      <a
        href="#projects"
        aria-label={t("hero_scroll")}
        className="absolute bottom-6 start-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-muted transition-colors hover:text-gold sm:flex rtl:translate-x-1/2"
      >
        <span className="text-[10px] font-semibold uppercase tracking-[0.3em]">{t("hero_scroll")}</span>
        <ChevronDown className="h-5 w-5 animate-bounce" />
      </a>
    </section>
  );
}

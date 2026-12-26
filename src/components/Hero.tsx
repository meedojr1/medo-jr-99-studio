import { LuArrowRight, LuArrowLeft, LuChevronDown } from "react-icons/lu";
import { useApp, useData, scrollToId } from "@/lib/store";
import { btnBase, CountUp } from "./ui";
import { cn } from "@/utils/cn";

export default function Hero() {
  const { t, isRtl } = useApp();
  const { projects, settings } = useData();
  const Arrow = isRtl ? LuArrowLeft : LuArrowRight;

  return (
    <section id="top" className="relative flex min-h-[100svh] items-center overflow-hidden pb-24 pt-32 sm:pt-36">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
        {/* Copy */}
        <div className="text-center lg:text-start">
          <div className="animate-fade-up inline-flex items-center gap-2.5 rounded-full border border-line-strong/60 bg-glass px-4 py-2 text-xs font-medium tracking-wide text-ink-muted backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-gold" />
            </span>
            {t("hero.badge")}
          </div>

          <h1
            dir="ltr"
            className="animate-fade-up mt-6 font-display text-[3.2rem] font-bold leading-[0.98] tracking-tight sm:text-7xl lg:text-[6.4rem]"
            style={{ animationDelay: "120ms" }}
          >
            <span className="gold-text glow-text block">MEDO JR 99</span>
          </h1>

          <p
            className="animate-fade-up mt-6 text-xl font-light text-ink sm:text-2xl md:text-3xl"
            style={{ animationDelay: "240ms" }}
          >
            {t("hero.subtitle")}
          </p>

          <p
            className="animate-fade-up mx-auto mt-5 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg lg:mx-0"
            style={{ animationDelay: "360ms" }}
          >
            {t("hero.intro")}
          </p>

          <div
            className="animate-fade-up mt-10 flex flex-col items-stretch justify-center gap-4 sm:flex-row lg:justify-start"
            style={{ animationDelay: "480ms" }}
          >
            <button onClick={() => scrollToId("projects")} className={cn(btnBase, "btn-gold group py-3.5")}>
              {t("hero.explore")}
              <Arrow className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
            </button>
            <button onClick={() => scrollToId("about")} className={cn(btnBase, "btn-ghost py-3.5")}>
              {t("hero.about")}
            </button>
          </div>

          <p
            className="animate-fade-up mt-10 font-display text-sm uppercase tracking-[0.35em] text-gold-light/90"
            style={{ animationDelay: "600ms" }}
          >
            {t("hero.tagline")}
          </p>
        </div>

        {/* Visual */}
        <div className="animate-fade-up relative mx-auto aspect-square w-full max-w-[440px]" style={{ animationDelay: "300ms" }}>
          <div className="absolute inset-0 rounded-full border border-line" />
          <div className="absolute inset-4 animate-spin-slow rounded-full border border-dashed border-gold/35" />
          <div
            className="absolute inset-10 animate-spin-slow rounded-full opacity-60 blur-[2px]"
            style={{
              background:
                "conic-gradient(from 0deg, transparent 0deg, var(--gold) 90deg, transparent 180deg, var(--gold-light) 270deg, transparent 360deg)",
              WebkitMask: "radial-gradient(circle, transparent 62%, #000 63%)",
              mask: "radial-gradient(circle, transparent 62%, #000 63%)",
            }}
          />
          <div className="absolute inset-[24%] flex animate-pulse-gold flex-col items-center justify-center rounded-[2.2rem] glass-strong text-center">
            <span className="gold-text font-display text-6xl font-bold sm:text-7xl">99</span>
            <span className="mt-3 text-[10px] uppercase tracking-[0.35em] text-ink-muted">{settings.ownerName}</span>
          </div>

          <div className="glass animate-float absolute start-0 top-[10%] rounded-2xl px-5 py-4 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.5)]">
            <p className="text-[10px] uppercase tracking-[0.25em] text-ink-muted">{t("stats.total")}</p>
            <p className="mt-1 font-display text-2xl font-semibold text-ink">
              <CountUp to={projects.length} />
            </p>
          </div>
          <div className="glass animate-float-slow absolute bottom-[12%] end-0 rounded-2xl px-5 py-4 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.5)]">
            <p className="text-[10px] uppercase tracking-[0.25em] text-ink-muted">{t("stats.years")}</p>
            <p className="mt-1 font-display text-2xl font-semibold text-gold-light">
              <CountUp to={settings.yearsExperience} decimals={1} suffix="+" />
            </p>
          </div>
        </div>
      </div>

      <button
        onClick={() => scrollToId("stats")}
        aria-label={t("hero.scroll")}
        className="absolute bottom-6 start-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-ink-muted transition-colors hover:text-gold sm:flex"
      >
        <span className="text-[10px] uppercase tracking-[0.35em]">{t("hero.scroll")}</span>
        <LuChevronDown className="h-5 w-5 animate-bounce" />
      </button>
    </section>
  );
}

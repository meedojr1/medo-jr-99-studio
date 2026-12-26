"use client";

import { FolderKanban, CheckCircle2, Code2, Clock } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import type { Stats } from "@/lib/types";

function CountUp({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let frame = 0;
    let started = false;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started) return;
        started = true;
        observer.disconnect();
        const start = performance.now();
        const duration = 1600;
        const tick = (now: number) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          setDisplay(value * eased);
          if (progress < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );

    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span ref={ref} className="tabular-nums">
      {display.toFixed(decimals)}
    </span>
  );
}

function StatCard({
  icon,
  label,
  children,
  delay,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
  delay: number;
}) {
  return (
    <Reveal delay={delay}>
      <div className="glass hover-lift group relative h-full overflow-hidden rounded-3xl p-7 sm:p-8">
        <div className="absolute -end-10 -top-10 h-32 w-32 rounded-full bg-gold/15 blur-3xl transition-opacity duration-500 group-hover:opacity-100" />
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl border border-gold/30 bg-gold/10 text-gold transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
          {icon}
        </div>
        <div className="gold-text text-5xl font-black tracking-tight sm:text-6xl">{children}</div>
        <p className="mt-3 text-sm font-medium text-muted sm:text-base">{label}</p>
      </div>
    </Reveal>
  );
}

export function StatsSection({ stats }: { stats: Stats }) {
  const { t } = useApp();
  const yearDecimals = Number.isInteger(stats.yearsExperience) ? 0 : 1;

  return (
    <section id="stats" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow={t("stats_eyebrow")} title={t("stats_title")} />

        <div className="mt-16 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4 xl:gap-6">
          <StatCard icon={<FolderKanban className="h-6 w-6" />} label={t("stat_projects")} delay={0}>
            <CountUp value={stats.totalProjects} />
          </StatCard>
          <StatCard icon={<CheckCircle2 className="h-6 w-6" />} label={t("stat_completed")} delay={100}>
            <CountUp value={stats.completedProjects} />
          </StatCard>
          <StatCard icon={<Code2 className="h-6 w-6" />} label={t("stat_tech")} delay={200}>
            <CountUp value={stats.technologiesUsed} />
          </StatCard>
          <StatCard icon={<Clock className="h-6 w-6" />} label={t("stat_years")} delay={300}>
            <CountUp value={stats.yearsExperience} decimals={yearDecimals} />
            <span className="text-3xl sm:text-4xl">+</span>
          </StatCard>
        </div>
      </div>
    </section>
  );
}

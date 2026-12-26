import { useMemo, type ComponentType } from "react";
import { LuCheckCheck, LuCode, LuFolderKanban, LuClock } from "react-icons/lu";
import { useApp, useData } from "@/lib/store";
import { CountUp, Reveal, SectionHeader } from "./ui";

interface StatItem {
  key: "stats.total" | "stats.completed" | "stats.tech" | "stats.years";
  value: number;
  decimals?: number;
  suffix?: string;
  icon: ComponentType<{ className?: string }>;
}

export default function Stats() {
  const { t } = useApp();
  const { projects, settings } = useData();

  const stats = useMemo<StatItem[]>(() => {
    const techs = new Set<string>();
    projects.forEach((p) => p.technologies.forEach((tech) => techs.add(tech.toLowerCase())));
    return [
      { key: "stats.total", value: projects.length, icon: LuFolderKanban },
      { key: "stats.completed", value: projects.filter((p) => p.status === "completed").length, icon: LuCheckCheck },
      { key: "stats.tech", value: techs.size, icon: LuCode },
      { key: "stats.years", value: settings.yearsExperience, decimals: 1, suffix: "+", icon: LuClock },
    ];
  }, [projects, settings.yearsExperience]);

  return (
    <section id="stats" className="relative px-5 py-24 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader title={t("stats.title")} />
        <div className="mt-14 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {stats.map((s, i) => (
            <Reveal key={s.key} delay={i * 120}>
              <div className="glass lift group relative h-full overflow-hidden rounded-3xl p-6 sm:p-8">
                <div className="absolute -end-10 -top-10 h-32 w-32 rounded-full bg-gold/10 blur-2xl transition-all duration-700 group-hover:scale-150 group-hover:bg-gold/20" />
                <s.icon className="relative h-6 w-6 text-gold" />
                <p className="relative mt-6 font-display text-4xl font-bold text-ink sm:text-5xl">
                  <CountUp to={s.value} decimals={s.decimals} suffix={s.suffix} />
                </p>
                <p className="relative mt-2 text-sm text-ink-muted">{t(s.key)}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

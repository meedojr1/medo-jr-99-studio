import { useMemo, useState } from "react";
import { LuArrowRight, LuArrowLeft, LuExternalLink, LuEye, LuSparkles } from "react-icons/lu";
import { useApp, useData } from "@/lib/store";
import type { Project } from "@/lib/types";
import { ProjectThumb, Reveal, SectionHeader, StatusBadge, btnBase } from "./ui";
import { CategoryPill, TechChips } from "./ProjectCard";
import ProjectCard from "./ProjectCard";
import ProjectModal from "./ProjectModal";
import { cn } from "@/utils/cn";

export default function Featured() {
  const { t, tp, isRtl } = useApp();
  const { projects } = useData();
  const [selected, setSelected] = useState<Project | null>(null);
  const Arrow = isRtl ? LuArrowLeft : LuArrowRight;

  const featured = useMemo(() => projects.filter((p) => p.featured), [projects]);
  if (featured.length === 0) return null;

  const [spotlight, ...others] = featured;
  const title = tp(spotlight, "title");
  const description = tp(spotlight, "description");

  return (
    <section id="featured" className="relative scroll-mt-24 px-5 py-28 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader eyebrow={t("featured.eyebrow")} title={t("featured.title")} subtitle={t("featured.subtitle")} />

        <Reveal className="mt-14">
          <div className="glass lift relative grid overflow-hidden rounded-[2rem] lg:grid-cols-[1.25fr_1fr]">
            <div className="absolute -start-24 -top-24 h-72 w-72 rounded-full bg-gold/15 blur-3xl" />
            <button
              type="button"
              onClick={() => setSelected(spotlight)}
              className="group relative block min-h-[260px] overflow-hidden text-start sm:min-h-[380px]"
              aria-label={`${t("projects.details")}: ${title}`}
            >
              <ProjectThumb project={spotlight} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-surface-2/60" />
              <span className="absolute bottom-5 start-5 inline-flex items-center gap-2 rounded-full bg-black/60 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md transition-transform duration-500 group-hover:-translate-y-1">
                <LuEye className="h-4 w-4 text-gold" />
                {t("projects.details")}
              </span>
            </button>

            <div className="relative flex flex-col justify-center gap-6 p-7 sm:p-10 lg:p-12" dir={isRtl ? "rtl" : "ltr"}>
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full gold-gradient px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-black">
                  <LuSparkles className="h-3 w-3" />
                  {t("projects.featured")}
                </span>
                <StatusBadge status={spotlight.status} />
              </div>

              <div>
                <CategoryPill category={spotlight.category} />
                <h3 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-4xl">
                  <span className="gold-text">{title}</span>
                </h3>
                {description && <p className="mt-4 text-base leading-relaxed text-ink-muted sm:text-lg">{description}</p>}
              </div>

              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted">{t("projects.technologies")}</p>
                <TechChips items={spotlight.technologies} />
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                {spotlight.url && (
                  <a
                    href={spotlight.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(btnBase, "btn-gold group py-3.5")}
                  >
                    {t("featured.visit")}
                    <LuExternalLink className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5" />
                  </a>
                )}
                <button type="button" onClick={() => setSelected(spotlight)} className={cn(btnBase, "btn-ghost py-3.5")}>
                  {t("projects.details")}
                  <Arrow className="h-4 w-4 rtl:rotate-180" />
                </button>
              </div>
            </div>
          </div>
        </Reveal>

        {others.length > 0 && (
          <div className="mt-16">
            <Reveal>
              <h3 className="mb-8 font-display text-2xl font-semibold">{t("featured.more")}</h3>
            </Reveal>
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {others.map((p, i) => (
                <Reveal key={p.id} delay={i * 100} className="h-full">
                  <ProjectCard project={p} onOpen={setSelected} />
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </div>

      <ProjectModal project={selected} onClose={() => setSelected(null)} />
    </section>
  );
}

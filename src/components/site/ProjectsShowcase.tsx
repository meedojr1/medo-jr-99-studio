"use client";

import { ExternalLink, Info, Search, Star } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { Reveal, SectionHeading } from "@/components/ui/Reveal";
import { CATEGORY_KEYS, CATEGORY_LABELS, type CategoryKey } from "@/lib/constants";
import type { Project } from "@/lib/types";
import {
  CATEGORY_ICONS,
  CategoryLabel,
  ProjectModal,
  ProjectThumb,
  StatusBadge,
} from "./ProjectParts";

type ProjectsShowcaseProps = {
  projects: Project[];
};

export function ProjectsShowcase({ projects }: ProjectsShowcaseProps) {
  const { t, localize, isAr, lang } = useApp();
  const [category, setCategory] = useState<CategoryKey | "all">("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Project | null>(null);

  const closeModal = useCallback(() => setSelected(null), []);

  const featured = useMemo(() => projects.filter((p) => p.isFeatured), [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((project) => {
      if (category !== "all" && project.category !== category) return false;
      if (!q) return true;
      const { name, description } = localize(project);
      const haystack = [
        name,
        description,
        project.name,
        project.nameAr ?? "",
        project.technologies.join(" "),
        CATEGORY_LABELS[project.category].en,
        CATEGORY_LABELS[project.category].ar,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, category, query, localize]);

  const countFor = (key: CategoryKey) => projects.filter((p) => p.category === key).length;

  return (
    <>
      {featured.length > 0 ? (
        <section id="featured" className="relative py-24 sm:py-32">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <SectionHeading
              eyebrow={t("featured_eyebrow")}
              title={t("featured_title")}
              description={t("featured_desc")}
            />

            <div className="mt-16 flex flex-col gap-10">
              {featured.map((project, index) => {
                const { name, description } = localize(project);
                const Icon = CATEGORY_ICONS[project.category];
                return (
                  <Reveal key={project.id} delay={index * 80}>
                    <article className="glass gold-glow group relative grid overflow-hidden rounded-[2rem] md:grid-cols-2">
                      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-gold/10 via-transparent to-transparent" />
                      <div className="relative aspect-[16/11] overflow-hidden md:aspect-auto md:min-h-[360px]">
                        <ProjectThumb project={project} />
                        <span className="absolute start-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-black shadow-lg">
                          <Star className="h-3.5 w-3.5 fill-current" />
                          {t("featured_badge")}
                        </span>
                      </div>

                      <div className="flex flex-col gap-6 p-7 sm:p-10">
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                            <Icon className="h-4 w-4" />
                            <CategoryLabel category={project.category} />
                          </span>
                          <StatusBadge status={project.status} />
                        </div>
                        <h3 className="gold-text text-3xl font-black tracking-tight sm:text-4xl">{name}</h3>
                        <p className="text-sm leading-relaxed text-muted sm:text-base">
                          {description || (isAr ? "مشروع مميز من الاستوديو." : "A featured project from the studio.")}
                        </p>
                        {project.technologies.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {project.technologies.map((tech) => (
                              <span key={tech} className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium">
                                {tech}
                              </span>
                            ))}
                          </div>
                        ) : null}
                        <div className="mt-auto flex flex-wrap gap-3 pt-2">
                          {project.url ? (
                            <a
                              href={project.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="gold-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold"
                            >
                              {t("view_project")}
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => setSelected(project)}
                            className="ghost-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold"
                          >
                            <Info className="h-4 w-4" />
                            {t("details")}
                          </button>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      <section id="projects" className="relative py-24 sm:py-32">
        <div className="absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <SectionHeading
            eyebrow={t("projects_eyebrow")}
            title={t("projects_title")}
            description={t("projects_desc")}
          />

          <Reveal className="mt-12 flex flex-col gap-5">
            <div className="glass relative flex items-center gap-3 rounded-2xl px-5 py-3.5 focus-within:border-gold/60 focus-within:shadow-[0_0_30px_-8px_rgba(212,175,55,0.5)] transition-all duration-500">
              <Search className="h-5 w-5 shrink-0 text-gold" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("search_placeholder")}
                aria-label={t("search_placeholder")}
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted sm:text-base"
              />
            </div>

            <div className="custom-scroll -mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
              <FilterChip
                active={category === "all"}
                onClick={() => setCategory("all")}
                label={t("filter_all")}
                count={projects.length}
              />
              {CATEGORY_KEYS.map((key) => (
                <FilterChip
                  key={key}
                  active={category === key}
                  onClick={() => setCategory(key)}
                  label={CATEGORY_LABELS[key][lang]}
                  count={countFor(key)}
                />
              ))}
            </div>
          </Reveal>

          {filtered.length === 0 ? (
            <div className="glass mt-12 rounded-3xl px-6 py-16 text-center text-muted">{t("no_results")}</div>
          ) : (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((project, index) => {
                const { name, description } = localize(project);
                const Icon = CATEGORY_ICONS[project.category];
                return (
                  <article
                    key={project.id}
                    className="glass hover-lift group fade-up flex flex-col overflow-hidden rounded-3xl"
                    style={{ animationDelay: `${Math.min(index * 70, 420)}ms` }}
                  >
                    <button
                      type="button"
                      onClick={() => setSelected(project)}
                      aria-label={`${t("details")}: ${name}`}
                      className="relative aspect-[16/10] w-full overflow-hidden text-start"
                    >
                      <ProjectThumb project={project} />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      {project.isFeatured ? (
                        <span className="absolute start-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-gold px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-black shadow-lg">
                          <Star className="h-3 w-3 fill-current" />
                          {t("featured_badge")}
                        </span>
                      ) : null}
                      <div className="absolute end-4 top-4">
                        <StatusBadge status={project.status} />
                      </div>
                    </button>

                    <div className="flex flex-1 flex-col gap-4 p-6">
                      <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                        <Icon className="h-3.5 w-3.5" />
                        <CategoryLabel category={project.category} />
                      </span>
                      <h3 className="text-xl font-bold tracking-tight">{name}</h3>
                      <p className="line-clamp-3 text-sm leading-relaxed text-muted">{description}</p>
                      {project.technologies.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {project.technologies.slice(0, 5).map((tech) => (
                            <span key={tech} className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-[11px] font-medium text-muted">
                              {tech}
                            </span>
                          ))}
                        </div>
                      ) : null}

                      <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
                        {project.url ? (
                          <a
                            href={project.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="gold-btn inline-flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold sm:text-sm"
                          >
                            {t("view_project")}
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => setSelected(project)}
                          className="ghost-btn inline-flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold sm:text-sm"
                        >
                          <Info className="h-3.5 w-3.5" />
                          {t("details")}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {selected ? <ProjectModal project={selected} onClose={closeModal} /> : null}
    </>
  );
}

function FilterChip({
  active,
  onClick,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-300 sm:text-sm ${
        active
          ? "border-gold bg-gold text-black shadow-[0_0_25px_-6px_rgba(212,175,55,0.8)]"
          : "border-line bg-surface text-muted hover:border-gold/50 hover:text-fg"
      }`}
    >
      {label}
      <span
        className={`rounded-full px-1.5 py-0.5 text-[10px] ${
          active ? "bg-black/15 text-black" : "bg-line text-muted"
        }`}
      >
        {count}
      </span>
    </button>
  );
}

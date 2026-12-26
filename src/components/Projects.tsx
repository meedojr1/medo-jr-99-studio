import { useMemo, useState } from "react";
import { LuSearch, LuX, LuRefreshCw, LuFolderOpen } from "react-icons/lu";
import { useApp, useData } from "@/lib/store";
import { CATEGORIES, STATUSES } from "@/lib/constants";
import type { Category, Project, ProjectStatus } from "@/lib/types";
import { cn } from "@/utils/cn";
import { btnBase, CardSkeleton, Reveal, SectionHeader } from "./ui";
import ProjectCard, { CATEGORY_ICON } from "./ProjectCard";
import ProjectModal from "./ProjectModal";

export default function Projects() {
  const { t } = useApp();
  const { projects, state, error, refresh } = useData();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [status, setStatus] = useState<ProjectStatus | "all">("all");
  const [selected, setSelected] = useState<Project | null>(null);

  const counts = useMemo(() => {
    const map = new Map<Category, number>();
    projects.forEach((p) => map.set(p.category, (map.get(p.category) || 0) + 1));
    return map;
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (status !== "all" && p.status !== status) return false;
      if (!q) return true;
      const haystack = [p.title, p.titleAr, p.description, p.descriptionAr, p.technologies.join(" "), t(`cat.${p.category}`)]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, query, category, status, t]);

  const filtersActive = query.trim() !== "" || category !== "all" || status !== "all";
  const resetFilters = () => {
    setQuery("");
    setCategory("all");
    setStatus("all");
  };

  const chipClass = (active: boolean) =>
    cn(
      "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-300",
      active
        ? "border-gold/70 bg-gold/15 text-gold-light shadow-[0_0_24px_-6px_var(--gold-glow)]"
        : "border-line bg-glass text-ink-muted hover:border-gold/40 hover:text-ink"
    );

  return (
    <section id="projects" className="relative scroll-mt-24 px-5 py-28 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeader eyebrow={t("projects.eyebrow")} title={t("projects.title")} subtitle={t("projects.subtitle")} />

        {/* Toolbar */}
        <Reveal className="mt-14">
          <div className="glass rounded-3xl p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
              <label className="relative flex-1">
                <span className="sr-only">{t("projects.search")}</span>
                <LuSearch className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("projects.search")}
                  className="field ps-11 pe-11"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label={t("common.close")}
                    className="absolute end-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted hover:bg-glass hover:text-ink"
                  >
                    <LuX className="h-4 w-4" />
                  </button>
                )}
              </label>
              <label className="shrink-0">
                <span className="sr-only">{t("projects.status")}</span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProjectStatus | "all")}
                  className="field cursor-pointer lg:w-56"
                >
                  <option value="all">{t("projects.all")} — {t("projects.status")}</option>
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {t(`status.${s}`)}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label={t("projects.category")}>
              <button
                type="button"
                role="tab"
                aria-selected={category === "all"}
                onClick={() => setCategory("all")}
                className={chipClass(category === "all")}
              >
                {t("projects.all")}
                <span className="rounded-full bg-ink/10 px-2 py-0.5 text-[10px]">{projects.length}</span>
              </button>
              {CATEGORIES.map((c) => {
                const Icon = CATEGORY_ICON[c];
                const count = counts.get(c) || 0;
                return (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={category === c}
                    onClick={() => setCategory(c)}
                    className={chipClass(category === c)}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {t(`cat.${c}`)}
                    {count > 0 && (
                      <span className="rounded-full bg-ink/10 px-2 py-0.5 text-[10px]">{count}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Results meta */}
        {state === "ready" && projects.length > 0 && (
          <div className="mt-6 flex items-center justify-between gap-4 text-sm text-ink-muted">
            <p>
              {t("projects.showing")}{" "}
              <span className="font-semibold text-ink">{filtered.length}</span> {t("projects.of")}{" "}
              <span className="font-semibold text-ink">{projects.length}</span>
            </p>
            {filtersActive && (
              <button onClick={resetFilters} className="text-gold-light underline-offset-4 hover:underline">
                {t("projects.reset")}
              </button>
            )}
          </div>
        )}

        {/* Grid states */}
        <div className="mt-8">
          {state === "loading" && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label={t("projects.loading")}>
              {[0, 1, 2].map((i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          )}

          {state === "error" && (
            <div className="glass mx-auto flex max-w-lg flex-col items-center gap-4 rounded-3xl p-10 text-center">
              <p className="text-ink">{t("projects.error")}</p>
              {error && <p className="text-sm text-ink-muted">{error}</p>}
              <button onClick={() => void refresh()} className={cn(btnBase, "btn-gold")}>
                <LuRefreshCw className="h-4 w-4" />
                {t("projects.retry")}
              </button>
            </div>
          )}

          {state === "ready" && projects.length === 0 && (
            <Reveal>
              <div className="glass mx-auto flex max-w-lg flex-col items-center gap-4 rounded-3xl p-12 text-center">
                <LuFolderOpen className="h-10 w-10 text-gold" />
                <h3 className="font-display text-xl font-semibold">{t("projects.empty")}</h3>
                <p className="text-sm text-ink-muted">{t("projects.emptyHint")}</p>
              </div>
            </Reveal>
          )}

          {state === "ready" && projects.length > 0 && filtered.length === 0 && (
            <div className="glass mx-auto flex max-w-lg flex-col items-center gap-4 rounded-3xl p-12 text-center">
              <LuSearch className="h-9 w-9 text-gold" />
              <p className="text-ink-muted">{t("projects.noResults")}</p>
              <button onClick={resetFilters} className={cn(btnBase, "btn-ghost")}>
                {t("projects.reset")}
              </button>
            </div>
          )}

          {state === "ready" && filtered.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((project, i) => (
                <Reveal key={project.id} delay={Math.min(i, 5) * 90} className="h-full">
                  <ProjectCard project={project} onOpen={setSelected} index={i} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>

      <ProjectModal project={selected} onClose={() => setSelected(null)} />
    </section>
  );
}

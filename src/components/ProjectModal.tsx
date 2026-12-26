import { useEffect, useRef } from "react";
import { LuExternalLink, LuX } from "react-icons/lu";
import { useApp } from "@/lib/store";
import type { Project } from "@/lib/types";
import { ProjectThumb, StatusBadge } from "./ui";
import { CategoryPill, TechChips } from "./ProjectCard";

interface Props {
  project: Project | null;
  onClose: () => void;
}

export default function ProjectModal({ project, onClose }: Props) {
  const { t, tp, isRtl } = useApp();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 50);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      window.clearTimeout(focusTimer);
    };
  }, [project, onClose]);

  if (!project) return null;
  const title = tp(project, "title");
  const description = tp(project, "description");
  const hasUrl = Boolean(project.url);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <button
        type="button"
        aria-label={t("common.close")}
        onClick={onClose}
        className="modal-backdrop absolute inset-0 cursor-default bg-black/70 backdrop-blur-md"
      />
      <div className="modal-panel glass-strong relative flex max-h-[92svh] w-full flex-col overflow-hidden rounded-t-3xl shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)] sm:max-w-3xl sm:rounded-3xl">
        <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden">
          <ProjectThumb project={project} />
          <div className="absolute inset-0 bg-gradient-to-t from-surface-2 via-transparent to-transparent" />
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t("projects.close")}
            className="absolute end-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md transition-all duration-300 hover:rotate-90 hover:bg-gold hover:text-black"
          >
            <LuX className="h-5 w-5" />
          </button>
          <div className="absolute start-5 top-4">
            <StatusBadge status={project.status} className="bg-black/40 backdrop-blur-md" />
          </div>
        </div>

        <div className="overflow-y-auto p-6 sm:p-8" dir={isRtl ? "rtl" : "ltr"}>
          <CategoryPill category={project.category} />
          <h3 id="project-modal-title" className="mt-3 font-display text-2xl font-semibold sm:text-3xl">
            {title}
          </h3>
          {description && <p className="mt-4 leading-relaxed text-ink-muted">{description}</p>}

          {project.status === "coming-soon" && (
            <p className="mt-5 rounded-2xl border border-violet-400/30 bg-violet-400/10 px-4 py-3 text-sm text-violet-300">
              {t("projects.comingSoonNote")}
            </p>
          )}

          <div className="mt-7">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted">{t("projects.technologies")}</p>
            <TechChips items={project.technologies} />
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {hasUrl ? (
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold group flex-1 rounded-full px-6 py-3.5 text-center text-sm font-semibold"
              >
                <span className="inline-flex items-center justify-center gap-2">
                  {t("projects.visit")}
                  <LuExternalLink className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5" />
                </span>
              </a>
            ) : (
              <span className="flex-1 rounded-full border border-line px-6 py-3.5 text-center text-sm text-ink-muted">
                {t("projects.noUrl")}
              </span>
            )}
            <button type="button" onClick={onClose} className="btn-ghost flex-1 rounded-full px-6 py-3.5 text-sm font-semibold">
              {t("projects.close")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect } from "react";
import { createPortal } from "react-dom";
import {
  AppWindow,
  BookOpen,
  ExternalLink,
  FlaskConical,
  Globe,
  Layers,
  LayoutDashboard,
  ShoppingBag,
  X,
  type LucideIcon,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import {
  CATEGORY_LABELS,
  STATUS_LABELS,
  type CategoryKey,
  type StatusKey,
} from "@/lib/constants";
import type { Project } from "@/lib/types";

export const CATEGORY_ICONS: Record<CategoryKey, LucideIcon> = {
  websites: Globe,
  "online-stores": ShoppingBag,
  "web-applications": AppWindow,
  "islamic-websites": BookOpen,
  dashboards: LayoutDashboard,
  experimental: FlaskConical,
  other: Layers,
};

const STATUS_STYLES: Record<StatusKey, string> = {
  completed:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  "in-development":
    "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  "coming-soon": "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
};

export function StatusBadge({ status }: { status: StatusKey }) {
  const { lang } = useApp();
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold backdrop-blur-md ${STATUS_STYLES[status]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {STATUS_LABELS[status][lang]}
    </span>
  );
}

export function CategoryLabel({ category }: { category: CategoryKey }) {
  const { lang } = useApp();
  return CATEGORY_LABELS[category][lang];
}

export function ProjectThumb({
  project,
  className = "",
}: {
  project: Project;
  className?: string;
}) {
  const src = project.thumbnailUrl || project.screenshotUrl;
  const Icon = CATEGORY_ICONS[project.category];

  if (src) {
    return (
      <img
        src={src}
        alt={project.name}
        loading="lazy"
        className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${className}`}
      />
    );
  }

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-gold/25 via-surface-strong to-bg ${className}`}
    >
      <div className="grid-bg absolute inset-0 opacity-60" />
      <div className="absolute -top-10 end-0 h-40 w-40 rounded-full bg-gold/30 blur-3xl" />
      <Icon className="relative h-14 w-14 text-gold drop-shadow-[0_0_18px_rgba(212,175,55,0.7)] transition-transform duration-700 group-hover:scale-110" />
    </div>
  );
}

export function ProjectModal({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const { t, localize, lang } = useApp();
  const { name, description } = localize(project);
  const Icon = CATEGORY_ICONS[project.category];
  const image = project.screenshotUrl || project.thumbnailUrl;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  const modal = (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-8" role="dialog" aria-modal="true" aria-label={name}>
      <button
        type="button"
        aria-label={t("close")}
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-md transition-opacity"
      />
      <div
        className="glass modal-in relative z-10 grid max-h-[90dvh] w-full max-w-4xl overflow-hidden rounded-[2rem] shadow-2xl md:grid-cols-2"
        style={{ backgroundColor: "var(--surface-strong)" }}
      >
        <div className="relative min-h-56 bg-bg md:min-h-full">
          {image ? (
            <img src={image} alt={name} className="h-full w-full object-cover" />
          ) : (
            <div className="relative flex h-full min-h-56 w-full items-center justify-center overflow-hidden bg-gradient-to-br from-gold/25 via-surface-strong to-bg">
              <div className="grid-bg absolute inset-0 opacity-60" />
              <Icon className="relative h-20 w-20 text-gold drop-shadow-[0_0_24px_rgba(212,175,55,0.7)]" />
              <span className="absolute bottom-4 start-4 text-xs text-muted">{t("no_preview")}</span>
            </div>
          )}
        </div>

        <div className="custom-scroll flex flex-col gap-5 overflow-y-auto p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="inline-flex w-fit items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                <Icon className="h-4 w-4" />
                <CategoryLabel category={project.category} />
              </span>
              <h3 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{name}</h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t("close")}
              className="ghost-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <StatusBadge status={project.status} />

          <p className="text-sm leading-relaxed text-muted sm:text-base">
            {description || (lang === "ar" ? "لا يوجد وصف بعد." : "No description yet.")}
          </p>

          {project.technologies.length > 0 ? (
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                {t("technologies_label")}
              </span>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span key={tech} className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium">
                    {tech}
                  </span>
                ))}
              </div>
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
              onClick={onClose}
              className="ghost-btn rounded-full px-6 py-3 text-sm font-bold"
            >
              {t("close")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}

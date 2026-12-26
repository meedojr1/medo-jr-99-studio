import type { ComponentType } from "react";
import {
  LuAppWindow,
  LuBookOpen,
  LuExternalLink,
  LuEye,
  LuFlaskConical,
  LuFolder,
  LuGlobe,
  LuLayoutDashboard,
  LuShoppingBag,
  LuStar,
} from "react-icons/lu";
import { useApp } from "@/lib/store";
import type { Category, Project } from "@/lib/types";
import { cn } from "@/utils/cn";
import { ProjectThumb, StatusBadge } from "./ui";

export const CATEGORY_ICON: Record<Category, ComponentType<{ className?: string }>> = {
  websites: LuGlobe,
  stores: LuShoppingBag,
  webapps: LuAppWindow,
  islamic: LuBookOpen,
  dashboards: LuLayoutDashboard,
  experimental: LuFlaskConical,
  other: LuFolder,
};

export function CategoryPill({ category, className }: { category: Category; className?: string }) {
  const { t } = useApp();
  const Icon = CATEGORY_ICON[category] ?? LuFolder;
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.18em] text-gold", className)}>
      <Icon className="h-3.5 w-3.5" />
      {t(`cat.${category}`)}
    </span>
  );
}

export function TechChips({ items, max, className }: { items: string[]; max?: number; className?: string }) {
  const shown = max ? items.slice(0, max) : items;
  const rest = max ? items.length - shown.length : 0;
  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {shown.map((tech) => (
        <li
          key={tech}
          className="rounded-full border border-line bg-glass px-3 py-1 text-[11px] font-medium text-ink-muted transition-colors duration-300 hover:border-gold/50 hover:text-gold-light"
        >
          {tech}
        </li>
      ))}
      {rest > 0 && (
        <li className="rounded-full border border-line px-3 py-1 text-[11px] text-ink-muted">+{rest}</li>
      )}
    </ul>
  );
}

interface ProjectCardProps {
  project: Project;
  onOpen: (project: Project) => void;
  index?: number;
}

export default function ProjectCard({ project, onOpen }: ProjectCardProps) {
  const { t, tp } = useApp();
  const title = tp(project, "title");
  const description = tp(project, "description");

  return (
    <article className="group glass lift relative flex h-full flex-col overflow-hidden rounded-3xl">
      <button
        type="button"
        onClick={() => onOpen(project)}
        className="relative block aspect-[16/10] w-full overflow-hidden text-start"
        aria-label={`${t("projects.details")}: ${title}`}
      >
        <ProjectThumb project={project} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
        <div className="absolute start-4 top-4 flex flex-wrap gap-2">
          {project.featured && (
            <span className="inline-flex items-center gap-1.5 rounded-full gold-gradient px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-black shadow-[0_0_20px_var(--gold-glow)]">
              <LuStar className="h-3 w-3" />
              {t("projects.featured")}
            </span>
          )}
        </div>
        <div className="absolute end-4 top-4">
          <StatusBadge status={project.status} className="bg-black/40 backdrop-blur-md" />
        </div>
        <span className="absolute bottom-4 start-4 inline-flex translate-y-3 items-center gap-2 rounded-full bg-black/60 px-4 py-2 text-xs font-semibold text-white opacity-0 backdrop-blur-md transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          <LuEye className="h-4 w-4 text-gold" />
          {t("projects.details")}
        </span>
      </button>

      <div className="flex flex-1 flex-col p-6">
        <CategoryPill category={project.category} />
        <h3 className="mt-3 font-display text-xl font-semibold leading-snug text-ink transition-colors duration-500 group-hover:text-gold-light">
          {title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted">{description}</p>

        <div className="mt-5">
          <TechChips items={project.technologies} max={4} />
        </div>

        <div className="mt-auto flex items-center gap-3 pt-6">
          <button
            type="button"
            onClick={() => onOpen(project)}
            className="btn-ghost flex-1 rounded-full px-4 py-2.5 text-sm font-semibold"
          >
            {t("projects.details")}
          </button>
          {project.url && (
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold flex-1 rounded-full px-4 py-2.5 text-center text-sm font-semibold"
            >
              <span className="inline-flex items-center justify-center gap-1.5">
                {t("projects.visit")}
                <LuExternalLink className="h-4 w-4" />
              </span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

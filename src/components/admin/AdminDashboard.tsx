"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Globe,
  LogOut,
  Moon,
  Pencil,
  Plus,
  Search,
  Star,
  Sun,
  Trash2,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { Logo } from "@/components/site/Navbar";
import { CategoryLabel, ProjectThumb, StatusBadge } from "@/components/site/ProjectParts";
import type { Project, SiteSettings } from "@/lib/types";
import { ProjectForm, type ProjectFormValues } from "./ProjectForm";
import { SettingsForm } from "./SettingsForm";

type Tab = "projects" | "settings";
type Toast = { type: "ok" | "err"; text: string } | null;

type AdminDashboardProps = {
  initialProjects: Project[];
  initialSettings: SiteSettings;
};

const actionBtn =
  "ghost-btn inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40";

export function AdminDashboard({ initialProjects, initialSettings }: AdminDashboardProps) {
  const { t, lang, toggleLang, theme, toggleTheme } = useApp();
  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [tab, setTab] = useState<Tab>("projects");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Project | "new" | null>(null);
  const [toast, setToast] = useState<Toast>(null);

  const notify = useCallback((type: "ok" | "err", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 3200);
  }, []);

  const api = useCallback(
    async <T,>(url: string, init: RequestInit = {}): Promise<T> => {
      const res = await fetch(url, {
        ...init,
        headers: { "content-type": "application/json" },
        cache: "no-store",
      });
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (!res.ok) {
        throw new Error(typeof data.error === "string" ? data.error : t("error_generic"));
      }
      return data as T;
    },
    [t],
  );

  const reload = useCallback(async () => {
    const data = await api<{ projects: Project[] }>("/api/admin/projects");
    setProjects(data.projects);
  }, [api]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter((p) =>
      [p.name, p.nameAr ?? "", p.category, p.status, p.technologies.join(" ")]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [projects, search]);

  const stats = useMemo(
    () => ({
      total: projects.length,
      visible: projects.filter((p) => p.isVisible).length,
      featured: projects.filter((p) => p.isFeatured).length,
      completed: projects.filter((p) => p.status === "completed").length,
    }),
    [projects],
  );

  async function saveProject(values: ProjectFormValues) {
    const isNew = editing === "new";
    const url = isNew ? "/api/admin/projects" : `/api/admin/projects/${(editing as Project).id}`;
    await api(url, { method: isNew ? "POST" : "PUT", body: JSON.stringify(values) });
    setEditing(null);
    notify("ok", t("saved"));
    await reload();
  }

  async function patchProject(project: Project, patch: Partial<Pick<Project, "isFeatured" | "isVisible">>) {
    setProjects((prev) => prev.map((p) => (p.id === project.id ? { ...p, ...patch } : p)));
    try {
      await api(`/api/admin/projects/${project.id}`, { method: "PUT", body: JSON.stringify(patch) });
    } catch (err) {
      notify("err", err instanceof Error ? err.message : t("error_generic"));
      await reload();
    }
  }

  async function removeProject(project: Project) {
    if (!window.confirm(t("admin_delete_confirm"))) return;
    try {
      await api(`/api/admin/projects/${project.id}`, { method: "DELETE" });
      notify("ok", t("confirm_delete_done"));
      await reload();
    } catch (err) {
      notify("err", err instanceof Error ? err.message : t("error_generic"));
    }
  }

  async function moveProject(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= projects.length) return;
    const next = [...projects];
    [next[index], next[target]] = [next[target], next[index]];
    setProjects(next);
    try {
      await api("/api/admin/projects/reorder", {
        method: "POST",
        body: JSON.stringify({ ids: next.map((p) => p.id) }),
      });
      await reload();
    } catch (err) {
      notify("err", err instanceof Error ? err.message : t("error_generic"));
      await reload();
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST", cache: "no-store" });
    router.refresh();
  }

  return (
    <div className="min-h-dvh bg-bg">
      <header className="glass-nav sticky top-0 z-40">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-4">
            <Logo compact />
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-extrabold tracking-tight">{t("admin_title")}</span>
              <span className="text-[11px] text-muted">MEDO JR 99</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" className="ghost-btn hidden h-10 items-center gap-2 rounded-full px-4 text-xs font-semibold sm:inline-flex">
              <Globe className="h-4 w-4 text-gold" />
              {t("admin_view_site")}
            </Link>
            <button type="button" onClick={toggleLang} aria-label="Toggle language" className="ghost-btn h-10 rounded-full px-3 text-xs font-semibold">
              {t("lang_switch")}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? t("theme_to_light") : t("theme_to_dark")}
              className="ghost-btn flex h-10 w-10 items-center justify-center rounded-full"
            >
              {theme === "dark" ? <Sun className="h-4 w-4 text-gold" /> : <Moon className="h-4 w-4 text-gold" />}
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-4 text-xs font-semibold text-red-600 transition-colors hover:bg-red-500/20 dark:text-red-300"
            >
              <LogOut className="h-4 w-4" />
              {t("admin_logout")}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-10 sm:px-8">
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: t("admin_stat_total"), value: stats.total },
            { label: t("admin_stat_visible"), value: stats.visible },
            { label: t("admin_stat_featured"), value: stats.featured },
            { label: t("admin_stat_completed"), value: stats.completed },
          ].map((item) => (
            <div key={item.label} className="glass rounded-2xl p-5">
              <p className="gold-text text-3xl font-black tracking-tight">{item.value}</p>
              <p className="mt-1 text-xs font-medium uppercase tracking-wider text-muted">{item.label}</p>
            </div>
          ))}
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="glass inline-flex rounded-full p-1">
            {(["projects", "settings"] as Tab[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                aria-pressed={tab === key}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition-all duration-300 ${
                  tab === key ? "gold-btn" : "text-muted hover:text-fg"
                }`}
              >
                {key === "projects" ? t("admin_tab_projects") : t("admin_tab_settings")}
              </button>
            ))}
          </div>

          {tab === "projects" ? (
            <button
              type="button"
              onClick={() => setEditing("new")}
              className="gold-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold"
            >
              <Plus className="h-4 w-4" />
              {t("admin_add")}
            </button>
          ) : null}
        </div>

        {tab === "projects" ? (
          <section className="flex flex-col gap-5">
            <div className="glass flex items-center gap-3 rounded-2xl px-5 py-3">
              <Search className="h-4 w-4 text-gold" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("admin_search")}
                aria-label={t("admin_search")}
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
              />
            </div>

            {projects.length === 0 ? (
              <div className="glass rounded-3xl px-6 py-16 text-center text-muted">{t("admin_empty")}</div>
            ) : filtered.length === 0 ? (
              <div className="glass rounded-3xl px-6 py-16 text-center text-muted">{t("admin_no_match")}</div>
            ) : (
              <ul className="flex flex-col gap-3">
                {filtered.map((project) => {
                  const index = projects.findIndex((p) => p.id === project.id);
                  const canMove = !search.trim();
                  return (
                    <li
                      key={project.id}
                      className={`glass flex flex-col gap-4 rounded-2xl p-4 transition-opacity duration-300 lg:flex-row lg:items-center ${
                        project.isVisible ? "" : "opacity-60"
                      }`}
                    >
                      <div className="aspect-video w-full shrink-0 overflow-hidden rounded-xl border border-line lg:w-36">
                        <ProjectThumb project={project} />
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-base font-bold">{project.name}</h3>
                          {project.isFeatured ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold uppercase text-black">
                              <Star className="h-3 w-3 fill-current" />
                              {t("admin_featured")}
                            </span>
                          ) : null}
                          <StatusBadge status={project.status} />
                        </div>
                        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                          <span className="font-semibold text-gold">
                            <CategoryLabel category={project.category} />
                          </span>
                          <span>#{project.sortOrder}</span>
                          <span>{project.technologies.length} {lang === "ar" ? "تقنية" : "tech"}</span>
                          {project.url ? (
                            <a href={project.url} target="_blank" rel="noopener noreferrer" className="max-w-[16rem] truncate hover:text-gold" dir="ltr">
                              {project.url}
                            </a>
                          ) : null}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                        <button
                          type="button"
                          onClick={() => patchProject(project, { isFeatured: !project.isFeatured })}
                          className={`${actionBtn} ${project.isFeatured ? "border-gold/60 text-gold" : ""}`}
                          aria-pressed={project.isFeatured}
                        >
                          <Star className={`h-3.5 w-3.5 ${project.isFeatured ? "fill-current" : ""}`} />
                          {t("admin_featured")}
                        </button>
                        <button
                          type="button"
                          onClick={() => patchProject(project, { isVisible: !project.isVisible })}
                          className={actionBtn}
                          aria-pressed={project.isVisible}
                        >
                          {project.isVisible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                          {project.isVisible ? t("admin_visible") : t("admin_hidden")}
                        </button>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveProject(index, -1)}
                            disabled={!canMove || index <= 0}
                            aria-label={t("admin_move_up")}
                            title={t("admin_move_up")}
                            className="ghost-btn flex h-9 w-9 items-center justify-center rounded-full disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveProject(index, 1)}
                            disabled={!canMove || index >= projects.length - 1}
                            aria-label={t("admin_move_down")}
                            title={t("admin_move_down")}
                            className="ghost-btn flex h-9 w-9 items-center justify-center rounded-full disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <button type="button" onClick={() => setEditing(project)} className={actionBtn}>
                          <Pencil className="h-3.5 w-3.5 text-gold" />
                          {t("admin_edit")}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeProject(project)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-red-500/30 px-3 text-xs font-semibold text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {t("admin_delete")}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        ) : (
          <SettingsForm initial={initialSettings} onNotify={notify} />
        )}
      </main>

      {editing !== null ? (
        <ProjectForm
          key={editing === "new" ? "new" : editing.id}
          project={editing === "new" ? null : editing}
          onCancel={() => setEditing(null)}
          onSubmit={saveProject}
        />
      ) : null}

      {toast ? (
        <div
          role="status"
          className={`fixed bottom-6 start-1/2 z-[90] -translate-x-1/2 rounded-full border px-6 py-3 text-sm font-semibold shadow-2xl backdrop-blur-xl rtl:translate-x-1/2 ${
            toast.type === "ok"
              ? "border-gold/40 bg-bg/90 text-gold"
              : "border-red-500/40 bg-bg/90 text-red-600 dark:text-red-300"
          }`}
        >
          {toast.text}
        </div>
      ) : null}
    </div>
  );
}

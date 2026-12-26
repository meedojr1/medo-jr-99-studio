import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  LuArrowDown,
  LuArrowUp,
  LuCheck,
  LuExternalLink,
  LuFolderKanban,
  LuGlobe,
  LuLogOut,
  LuPencil,
  LuPlus,
  LuSearch,
  LuSettings,
  LuStar,
  LuTrash2,
  LuX,
  LuEye,
  LuEyeOff,
  LuDatabase,
  LuHardDrive,
} from "react-icons/lu";
import { api, getMode, ApiError } from "@/lib/api";
import { DEFAULT_SETTINGS } from "@/lib/constants";
import { navigate, useApp, useData } from "@/lib/store";
import type { Project, ProjectInput, Settings } from "@/lib/types";
import { cn } from "@/utils/cn";
import { Logo } from "@/components/Navbar";
import { Spinner, StatusBadge, ProjectThumb, btnBase } from "@/components/ui";
import ProjectForm, { Field } from "@/components/admin/ProjectForm";
import { CategoryPill } from "@/components/ProjectCard";

type Tab = "projects" | "settings";
interface Toast {
  id: number;
  kind: "ok" | "err";
  text: string;
}

const toInput = (p: Project): ProjectInput => ({
  title: p.title,
  titleAr: p.titleAr,
  description: p.description,
  descriptionAr: p.descriptionAr,
  url: p.url,
  category: p.category,
  technologies: p.technologies,
  status: p.status,
  thumbnail: p.thumbnail,
  screenshot: p.screenshot,
  featured: p.featured,
  visible: p.visible,
});

interface Props {
  onLogout: () => void;
  onSessionExpired: () => void;
}

export default function AdminDashboard({ onLogout, onSessionExpired }: Props) {
  const { t, tp, isRtl } = useApp();
  const { refresh } = useData();
  const [tab, setTab] = useState<Tab>("projects");
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Project | null | "new">(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  const notify = useCallback((kind: Toast["kind"], text: string) => {
    setToast({ id: Date.now(), kind, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleError = useCallback(
    (err: unknown) => {
      if (err instanceof ApiError && err.status === 401) {
        onSessionExpired();
        return;
      }
      notify("err", err instanceof Error ? err.message : t("common.error"));
    },
    [notify, onSessionExpired, t]
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setProjects(await api.adminListProjects());
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  useEffect(() => {
    void load();
  }, [load]);

  const sorted = useMemo(() => [...projects].sort((a, b) => a.order - b.order), [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter((p) =>
      [p.title, p.titleAr, p.url, p.category, p.technologies.join(" ")].join(" ").toLowerCase().includes(q)
    );
  }, [sorted, query]);

  const stats = useMemo(
    () => ({
      total: projects.length,
      completed: projects.filter((p) => p.status === "completed").length,
      featured: projects.filter((p) => p.featured).length,
      hidden: projects.filter((p) => !p.visible).length,
    }),
    [projects]
  );

  /* ----- actions ----- */
  const saveProject = async (input: ProjectInput) => {
    setSaving(true);
    try {
      const id = editing && editing !== "new" ? editing.id : undefined;
      await api.saveProject(input, id);
      notify("ok", t("admin.saved"));
      setEditing(null);
      await load();
      void refresh();
    } catch (err) {
      handleError(err);
    } finally {
      setSaving(false);
    }
  };

  const quickUpdate = async (p: Project, patch: Partial<ProjectInput>) => {
    setBusyId(p.id);
    try {
      await api.saveProject({ ...toInput(p), ...patch }, p.id);
      setProjects((list) => list.map((x) => (x.id === p.id ? { ...x, ...patch } : x)));
      void refresh();
    } catch (err) {
      handleError(err);
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (p: Project) => {
    if (!window.confirm(t("admin.deleteConfirm"))) return;
    setBusyId(p.id);
    try {
      await api.deleteProject(p.id);
      notify("ok", t("admin.deleted"));
      await load();
      void refresh();
    } catch (err) {
      handleError(err);
    } finally {
      setBusyId(null);
    }
  };

  const move = async (p: Project, dir: -1 | 1) => {
    const idx = sorted.findIndex((x) => x.id === p.id);
    const target = idx + dir;
    if (target < 0 || target >= sorted.length) return;
    const ids = sorted.map((x) => x.id);
    [ids[idx], ids[target]] = [ids[target], ids[idx]];
    setBusyId(p.id);
    try {
      await api.reorderProjects(ids);
      notify("ok", t("admin.orderSaved"));
      await load();
      void refresh();
    } catch (err) {
      handleError(err);
    } finally {
      setBusyId(null);
    }
  };

  const logout = async () => {
    await api.logout();
    onLogout();
  };

  const TabBtn = ({ id, icon, label }: { id: Tab; icon: ReactNode; label: string }) => (
    <button
      type="button"
      onClick={() => setTab(id)}
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all duration-300",
        tab === id ? "gold-gradient text-black shadow-[0_10px_30px_-10px_var(--gold-glow)]" : "text-ink-muted hover:text-ink"
      )}
      aria-pressed={tab === id}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <div className="min-h-[100svh] px-4 pb-24 pt-6 sm:px-8" dir={isRtl ? "rtl" : "ltr"}>
      <div className="mx-auto max-w-7xl">
        {/* Top bar */}
        <header className="glass-strong flex flex-wrap items-center justify-between gap-4 rounded-3xl px-5 py-4 animate-fade-up">
          <div className="flex items-center gap-4">
            <Logo />
            <span className="hidden h-6 w-px bg-line sm:block" />
            <div className="hidden sm:block">
              <p className="font-display text-sm font-semibold">{t("admin.title")}</p>
              <p className="flex items-center gap-1.5 text-[11px] text-ink-muted">
                {getMode() === "server" ? <LuDatabase className="h-3 w-3 text-gold" /> : <LuHardDrive className="h-3 w-3 text-gold" />}
                {getMode() === "server" ? t("admin.modeServer") : t("admin.modeLocal")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => navigate("/")} className="btn-ghost inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold">
              <LuGlobe className="h-4 w-4" />
              <span className="hidden sm:inline">{t("admin.tab.view")}</span>
            </button>
            <button onClick={logout} className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-500/5 px-4 py-2.5 text-xs font-semibold text-red-400 transition-all duration-300 hover:bg-red-500/15">
              <LuLogOut className="h-4 w-4" />
              {t("admin.logout")}
            </button>
          </div>
        </header>

        {/* Stats */}
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: t("admin.stats"), value: stats.total, icon: LuFolderKanban },
            { label: t("admin.statsCompleted"), value: stats.completed, icon: LuCheck },
            { label: t("admin.statsFeatured"), value: stats.featured, icon: LuStar },
            { label: t("admin.statsHidden"), value: stats.hidden, icon: LuEyeOff },
          ].map((s, i) => (
            <div key={s.label} className="glass lift rounded-2xl p-5 animate-fade-up" style={{ animationDelay: `${i * 80}ms` }}>
              <s.icon className="h-5 w-5 text-gold" />
              <p className="mt-4 font-display text-3xl font-bold">{s.value}</p>
              <p className="text-xs text-ink-muted">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="glass inline-flex gap-1 rounded-full p-1">
            <TabBtn id="projects" icon={<LuFolderKanban className="h-4 w-4" />} label={t("admin.tab.projects")} />
            <TabBtn id="settings" icon={<LuSettings className="h-4 w-4" />} label={t("admin.tab.settings")} />
          </div>
          {tab === "projects" && (
            <button onClick={() => setEditing("new")} className={cn(btnBase, "btn-gold py-3")}>
              <LuPlus className="h-4 w-4" />
              {t("admin.add")}
            </button>
          )}
        </div>

        {tab === "projects" && (
          <section className="mt-6 animate-fade-up">
            <div className="glass mb-4 flex items-center gap-3 rounded-2xl p-3">
              <LuSearch className="ms-2 h-4 w-4 text-ink-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("admin.search")}
                className="w-full bg-transparent px-1 py-2 text-sm text-ink outline-none placeholder:text-ink-muted/70"
                aria-label={t("admin.search")}
              />
              {query && (
                <button onClick={() => setQuery("")} aria-label={t("common.close")} className="me-1 rounded-full p-1.5 text-ink-muted hover:text-ink">
                  <LuX className="h-4 w-4" />
                </button>
              )}
            </div>
            <p className="mb-4 text-xs text-ink-muted">{t("admin.sortHint")}</p>

            {loading ? (
              <div className="glass flex items-center justify-center gap-3 rounded-3xl p-14 text-ink-muted">
                <Spinner className="text-gold" /> {t("common.loading")}
              </div>
            ) : filtered.length === 0 ? (
              <div className="glass rounded-3xl p-14 text-center text-ink-muted">{t("admin.none")}</div>
            ) : (
              <ul className="space-y-3">
                {filtered.map((p, i) => {
                  const busy = busyId === p.id;
                  const realIndex = sorted.findIndex((x) => x.id === p.id);
                  return (
                    <li
                      key={p.id}
                      className={cn(
                        "glass group flex flex-col gap-4 rounded-2xl p-4 transition-all duration-500 hover:border-line-strong md:flex-row md:items-center sm:p-5",
                        !p.visible && "opacity-60",
                        busy && "pointer-events-none opacity-70"
                      )}
                      style={{ animationDelay: `${i * 40}ms` }}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-4">
                        <div className="flex shrink-0 flex-col items-center gap-1">
                          <button
                            onClick={() => void move(p, -1)}
                            disabled={realIndex === 0 || busy}
                            aria-label={t("admin.moveUp")}
                            className="flex h-7 w-7 items-center justify-center rounded-full border border-line text-ink-muted transition-all hover:border-gold hover:text-gold disabled:opacity-30"
                          >
                            <LuArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <span className="font-display text-xs tabular-nums text-ink-muted" dir="ltr">
                            {realIndex + 1}
                          </span>
                          <button
                            onClick={() => void move(p, 1)}
                            disabled={realIndex === sorted.length - 1 || busy}
                            aria-label={t("admin.moveDown")}
                            className="flex h-7 w-7 items-center justify-center rounded-full border border-line text-ink-muted transition-all hover:border-gold hover:text-gold disabled:opacity-30"
                          >
                            <LuArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-line sm:h-20 sm:w-32">
                          <ProjectThumb project={p} />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-display text-base font-semibold">{tp(p, "title")}</p>
                          <p className="truncate text-xs text-ink-muted" dir="ltr">
                            {p.url}
                          </p>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <CategoryPill category={p.category} className="text-[10px]" />
                            <StatusBadge status={p.status} className="px-2 py-0.5 text-[10px]" />
                            {!p.visible && (
                              <span className="rounded-full border border-line px-2 py-0.5 text-[10px] uppercase text-ink-muted">{t("admin.hidden")}</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 md:justify-end">
                        <button
                          onClick={() => void quickUpdate(p, { featured: !p.featured })}
                          aria-pressed={p.featured}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition-all",
                            p.featured ? "border-gold/60 bg-gold/15 text-gold-light" : "border-line text-ink-muted hover:border-gold/40"
                          )}
                        >
                          <LuStar className={cn("h-3.5 w-3.5", p.featured && "fill-gold")} />
                          {t("admin.featured")}
                        </button>
                        <button
                          onClick={() => void quickUpdate(p, { visible: !p.visible })}
                          aria-pressed={p.visible}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition-all",
                            p.visible ? "border-line text-ink-muted hover:border-gold/40" : "border-violet-400/40 bg-violet-400/10 text-violet-300"
                          )}
                        >
                          {p.visible ? <LuEye className="h-3.5 w-3.5" /> : <LuEyeOff className="h-3.5 w-3.5" />}
                          {t("admin.visible")}
                        </button>
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={t("projects.visit")}
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink-muted transition-all hover:border-gold hover:text-gold"
                        >
                          <LuExternalLink className="h-4 w-4" />
                        </a>
                        <button
                          onClick={() => setEditing(p)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-2 text-xs font-semibold text-ink-muted transition-all hover:border-gold hover:text-gold-light"
                        >
                          <LuPencil className="h-3.5 w-3.5" />
                          {t("admin.edit")}
                        </button>
                        <button
                          onClick={() => void remove(p)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 px-3 py-2 text-xs font-semibold text-red-400 transition-all hover:bg-red-500/10"
                        >
                          <LuTrash2 className="h-3.5 w-3.5" />
                          {t("admin.delete")}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        )}

        {tab === "settings" && (
          <SettingsPanel
            onSaved={() => {
              notify("ok", t("admin.settingsSaved"));
              void refresh();
            }}
            onError={handleError}
          />
        )}
      </div>

      {/* Project modal */}
      {editing && (
        <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true">
          <button aria-label={t("common.close")} onClick={() => !saving && setEditing(null)} className="modal-backdrop absolute inset-0 bg-black/75 backdrop-blur-md" />
          <div className="modal-panel glass-strong relative max-h-[94svh] w-full overflow-hidden rounded-t-3xl sm:max-w-4xl sm:rounded-3xl">
            <div className="flex items-center justify-between border-b border-line px-6 py-5 sm:px-8">
              <h2 className="font-display text-xl font-semibold">
                {editing === "new" ? t("admin.add") : t("admin.edit")}
              </h2>
              <button onClick={() => setEditing(null)} aria-label={t("common.close")} className="flex h-9 w-9 items-center justify-center rounded-full text-ink-muted hover:bg-glass hover:text-ink">
                <LuX className="h-5 w-5" />
              </button>
            </div>
            <ProjectForm
              key={editing === "new" ? "new" : editing.id}
              initial={editing === "new" ? null : editing}
              saving={saving}
              onCancel={() => setEditing(null)}
              onSubmit={saveProject}
              onError={(msg) => notify("err", msg)}
            />
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "toast-in fixed bottom-6 start-1/2 z-[120] flex -translate-x-1/2 items-center gap-3 rounded-full px-5 py-3 text-sm font-medium shadow-2xl rtl:translate-x-1/2",
            toast.kind === "ok" ? "gold-gradient text-black" : "bg-red-600 text-white"
          )}
        >
          {toast.kind === "ok" ? <LuCheck className="h-4 w-4" /> : <LuX className="h-4 w-4" />}
          {toast.text}
        </div>
      )}
    </div>
  );
}

/* ---------------- Settings panel ---------------- */
function SettingsPanel({ onSaved, onError }: { onSaved: () => void; onError: (e: unknown) => void }) {
  const { t } = useApp();
  const { settings } = useData();
  const [form, setForm] = useState<Settings>(settings || DEFAULT_SETTINGS);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<Partial<Record<keyof Settings, string>>>({});
  const [dirty, setDirty] = useState(false);

  // Sync from server data only while the user has not started editing (avoids wiping input on refresh).
  useEffect(() => {
    if (!dirty) setForm(settings);
  }, [settings, dirty]);

  const set = (k: keyof Settings, v: string | number) => {
    setDirty(true);
    setForm((f) => ({ ...f, [k]: v }));
    setErr((e) => ({ ...e, [k]: undefined }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof err = {};
    const urlKeys: (keyof Settings)[] = ["github", "linkedin", "x", "instagram"];
    urlKeys.forEach((k) => {
      const v = String(form[k] || "").trim();
      if (v) {
        try {
          const u = new URL(v);
          if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error();
        } catch {
          next[k] = t("admin.urlRequired");
        }
      }
    });
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = t("admin.urlRequired");
    if (Object.keys(next).length) return setErr(next);

    setSaving(true);
    try {
      await api.saveSettings({ ...form, yearsExperience: Number(form.yearsExperience) || 0 });
      setDirty(false);
      onSaved();
    } catch (error) {
      onError(error);
    } finally {
      setSaving(false);
    }
  };

  const inp = "field";
  return (
    <section className="mt-6 animate-fade-up">
      <form onSubmit={submit} noValidate className="glass rounded-3xl p-6 sm:p-8">
        <h2 className="font-display text-xl font-semibold">{t("admin.settingsTitle")}</h2>
        <p className="mt-2 text-sm text-ink-muted">{t("admin.settingsHint")}</p>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <Field label={t("admin.years")}>
            <input className={inp} type="number" step="0.5" min={0} max={50} value={form.yearsExperience} onChange={(e) => set("yearsExperience", e.target.value)} />
          </Field>
          <Field label={t("contact.email")} error={err.email}>
            <input className={inp} dir="ltr" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
          </Field>
          <Field label={t("admin.whatsapp")}>
            <input className={inp} dir="ltr" value={form.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} placeholder="+1234567890" />
          </Field>
          <Field label={t("admin.github")} error={err.github}>
            <input className={inp} dir="ltr" value={form.github} onChange={(e) => set("github", e.target.value)} placeholder="https://github.com/..." />
          </Field>
          <Field label={t("admin.linkedin")} error={err.linkedin}>
            <input className={inp} dir="ltr" value={form.linkedin} onChange={(e) => set("linkedin", e.target.value)} placeholder="https://linkedin.com/in/..." />
          </Field>
          <Field label={t("admin.x")} error={err.x}>
            <input className={inp} dir="ltr" value={form.x} onChange={(e) => set("x", e.target.value)} placeholder="https://x.com/..." />
          </Field>
          <Field label={t("admin.instagram")} error={err.instagram}>
            <input className={inp} dir="ltr" value={form.instagram} onChange={(e) => set("instagram", e.target.value)} placeholder="https://instagram.com/..." />
          </Field>
        </div>

        <div className="mt-8 flex justify-end">
          <button type="submit" disabled={saving} className="btn-gold inline-flex items-center gap-2 rounded-full px-8 py-3 text-sm font-bold">
            {saving && <Spinner className="h-4 w-4" />}
            {t("admin.saveSettings")}
          </button>
        </div>
      </form>
    </section>
  );
}

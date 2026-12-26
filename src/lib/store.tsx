import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { translate, type Lang, type TKey } from "./i18n";
import { api, detectMode, getMode, onDataChange } from "./api";
import { DEFAULT_SETTINGS } from "./constants";
import type { DataMode, Project, Settings } from "./types";

/* ============================ App (language + theme) ============================ */
export type Theme = "dark" | "light";

interface AppContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  theme: Theme;
  toggleTheme: () => void;
  isRtl: boolean;
  t: (key: TKey) => string;
  /** Returns the localized field of a project (falls back to English). */
  tp: (project: Project, field: "title" | "description") => string;
}

const AppContext = createContext<AppContextValue | null>(null);

const META = {
  en: {
    title: "MEDO JR 99 — Digital Studio & Web Development",
    description:
      "MEDO JR 99 is a digital studio and web development brand crafting premium websites, online stores, web applications and interactive experiences. Explore the full project portfolio.",
  },
  ar: {
    title: "MEDO JR 99 — استوديو رقمي وتطوير مواقع",
    description:
      "MEDO JR 99 استوديو رقمي وعلامة لتطوير المواقع، تصنع مواقع فاخرة ومتاجر إلكترونية وتطبيقات ويب وتجارب تفاعلية. استكشف معرض المشاريع الكامل.",
  },
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = typeof localStorage !== "undefined" ? localStorage.getItem("medo-lang") : null;
    return saved === "ar" ? "ar" : "en";
  });
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = typeof localStorage !== "undefined" ? localStorage.getItem("medo-theme") : null;
    return saved === "light" ? "light" : "dark";
  });

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    document.title = META[lang].title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", META[lang].description);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", META[lang].title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", META[lang].description);
    localStorage.setItem("medo-lang", lang);
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem("medo-theme", theme);
  }, [theme]);

  const setLang = useCallback((l: Lang) => setLangState(l), []);
  const toggleLang = useCallback(() => setLangState((l) => (l === "en" ? "ar" : "en")), []);
  const toggleTheme = useCallback(() => setTheme((t) => (t === "dark" ? "light" : "dark")), []);

  const value = useMemo<AppContextValue>(
    () => ({
      lang,
      setLang,
      toggleLang,
      theme,
      toggleTheme,
      isRtl: lang === "ar",
      t: (key) => translate(lang, key),
      tp: (project, field) => {
        if (lang === "ar") {
          const ar = field === "title" ? project.titleAr : project.descriptionAr;
          if (ar) return ar;
        }
        return field === "title" ? project.title : project.description;
      },
    }),
    [lang, theme, setLang, toggleLang, toggleTheme]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

/* ============================ Data (projects + settings) ============================ */
type LoadState = "loading" | "ready" | "error";

interface DataContextValue {
  projects: Project[];
  settings: Settings;
  state: LoadState;
  error: string | null;
  mode: DataMode;
  refresh: () => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [state, setState] = useState<LoadState>("loading");
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<DataMode>("local");

  const refresh = useCallback(async () => {
    try {
      const [list, cfg] = await Promise.all([api.listProjects(), api.getSettings()]);
      setProjects(list);
      setSettings(cfg);
      setError(null);
      setState("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      setState("error");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    detectMode().then((m) => {
      if (cancelled) return;
      setMode(m);
      refresh();
    });
    const unsubscribe = onDataChange(() => void refresh());
    const onFocus = () => void refresh();
    const onStorage = (e: StorageEvent) => {
      if (e.key === "medo-jr-99-local-db") void refresh();
    };
    window.addEventListener("focus", onFocus);
    window.addEventListener("storage", onStorage);
    const interval = window.setInterval(() => {
      if (getMode() === "server") void refresh();
    }, 60_000);
    return () => {
      cancelled = true;
      unsubscribe();
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("storage", onStorage);
      window.clearInterval(interval);
    };
  }, [refresh]);

  const value = useMemo<DataContextValue>(
    () => ({ projects, settings, state, error, mode, refresh }),
    [projects, settings, state, error, mode, refresh]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used inside DataProvider");
  return ctx;
}

/* ============================ Minimal router ============================ */
export function usePathname(): string {
  const [path, setPath] = useState(() => window.location.pathname);
  useEffect(() => {
    const onChange = () => setPath(window.location.pathname);
    window.addEventListener("popstate", onChange);
    return () => window.removeEventListener("popstate", onChange);
  }, []);
  return path.length > 1 ? path.replace(/\/+$/, "") : path;
}

export function navigate(to: string) {
  if (window.location.pathname !== to) {
    window.history.pushState({}, "", to);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }
  window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

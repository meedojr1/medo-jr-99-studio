"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { LANG_COOKIE, THEME_COOKIE } from "@/lib/constants";
import { localizeProject, translate, type Lang, type TKey } from "@/lib/i18n";
import type { Project } from "@/lib/types";

export type Theme = "dark" | "light";

type AppContextValue = {
  lang: Lang;
  isAr: boolean;
  theme: Theme;
  toggleLang: () => void;
  toggleTheme: () => void;
  t: (key: TKey) => string;
  localize: (project: Project) => { name: string; description: string };
};

const AppContext = createContext<AppContextValue | null>(null);

const ONE_YEAR = 60 * 60 * 24 * 365;

function persist(name: string, value: string) {
  document.cookie = `${name}=${value}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
}

export function AppProviders({
  children,
  initialLang,
  initialTheme,
}: {
  children: ReactNode;
  initialLang: Lang;
  initialTheme: Theme;
}) {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [theme, setTheme] = useState<Theme>(initialTheme);

  // Keep <html> attributes in sync with the current language and theme.
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    root.classList.toggle("dark", theme === "dark");
  }, [lang, theme]);

  const toggleLang = useCallback(() => {
    setLang((prev) => {
      const next: Lang = prev === "en" ? "ar" : "en";
      persist(LANG_COOKIE, next);
      return next;
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      persist(THEME_COOKIE, next);
      return next;
    });
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      lang,
      isAr: lang === "ar",
      theme,
      toggleLang,
      toggleTheme,
      t: (key: TKey) => translate(lang, key),
      localize: (project: Project) => localizeProject(project, lang),
    }),
    [lang, theme, toggleLang, toggleTheme],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProviders");
  return context;
}

export const CATEGORY_KEYS = [
  "websites",
  "online-stores",
  "web-applications",
  "islamic-websites",
  "dashboards",
  "experimental",
  "other",
] as const;

export type CategoryKey = (typeof CATEGORY_KEYS)[number];

export const CATEGORY_LABELS: Record<CategoryKey, { en: string; ar: string }> = {
  websites: { en: "Websites", ar: "مواقع" },
  "online-stores": { en: "Online Stores", ar: "متاجر إلكترونية" },
  "web-applications": { en: "Web Applications", ar: "تطبيقات ويب" },
  "islamic-websites": { en: "Islamic Websites", ar: "مواقع إسلامية" },
  dashboards: { en: "Dashboards", ar: "لوحات تحكم" },
  experimental: { en: "Experimental Projects", ar: "مشاريع تجريبية" },
  other: { en: "Other Projects", ar: "مشاريع أخرى" },
};

export const STATUS_KEYS = ["completed", "in-development", "coming-soon"] as const;

export type StatusKey = (typeof STATUS_KEYS)[number];

export const STATUS_LABELS: Record<StatusKey, { en: string; ar: string }> = {
  completed: { en: "Completed", ar: "مكتمل" },
  "in-development": { en: "In Development", ar: "قيد التطوير" },
  "coming-soon": { en: "Coming Soon", ar: "قريباً" },
};

export const SETTING_KEYS = [
  "email",
  "github",
  "whatsapp",
  "linkedin",
  "instagram",
  "x",
  "experience_years",
] as const;

export type SettingKey = (typeof SETTING_KEYS)[number];

/** Editable placeholders – the admin dashboard overrides these values. */
export const DEFAULT_SETTINGS: Record<SettingKey, string> = {
  email: "your.email@example.com",
  github: "https://github.com/meedojr1",
  whatsapp: "https://wa.me/201000000000",
  linkedin: "https://linkedin.com/in/your-profile",
  instagram: "https://instagram.com/your-handle",
  x: "https://x.com/your-handle",
  experience_years: "1.5",
};

export const ISLAMIC_PROJECT_URL = "https://meedojr1.github.io/MEDO-JR-99-ISLAMIC/";

export const SEED_FLAG_KEY = "seed_islamic_v1";

export const SESSION_COOKIE = "medo_admin_session";
export const LANG_COOKIE = "medo_lang";
export const THEME_COOKIE = "medo_theme";

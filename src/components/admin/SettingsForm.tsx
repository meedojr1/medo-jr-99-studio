"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Save } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import type { SettingKey } from "@/lib/constants";
import type { TKey } from "@/lib/i18n";
import type { SiteSettings } from "@/lib/types";
import { FieldLabel, inputClass } from "./AdminUI";

const FIELDS: { key: SettingKey; label: TKey; placeholder: string; numeric?: boolean }[] = [
  { key: "email", label: "s_email", placeholder: "you@example.com" },
  { key: "github", label: "s_github", placeholder: "https://github.com/your-username" },
  { key: "whatsapp", label: "s_whatsapp", placeholder: "https://wa.me/201000000000" },
  { key: "linkedin", label: "s_linkedin", placeholder: "https://linkedin.com/in/your-profile" },
  { key: "instagram", label: "s_instagram", placeholder: "https://instagram.com/your-handle" },
  { key: "x", label: "s_x", placeholder: "https://x.com/your-handle" },
  { key: "experience_years", label: "s_experience", placeholder: "1.5", numeric: true },
];

export function SettingsForm({
  initial,
  onNotify,
}: {
  initial: SiteSettings;
  onNotify: (type: "ok" | "err", text: string) => void;
}) {
  const { t } = useApp();
  const [values, setValues] = useState<SiteSettings>(initial);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(values),
        cache: "no-store",
      });
      const data = (await res.json().catch(() => ({}))) as { settings?: SiteSettings; error?: string };
      if (!res.ok || !data.settings) throw new Error(data.error ?? t("error_generic"));
      setValues(data.settings);
      onNotify("ok", t("saved"));
    } catch (err) {
      onNotify("err", err instanceof Error ? err.message : t("error_generic"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="glass flex flex-col gap-8 rounded-3xl p-6 sm:p-8">
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-extrabold tracking-tight">{t("settings_title")}</h2>
        <p className="text-sm text-muted">{t("settings_desc")}</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {FIELDS.map((field) => (
          <div key={field.key} className="flex flex-col gap-2">
            <FieldLabel htmlFor={`s-${field.key}`}>{t(field.label)}</FieldLabel>
            <input
              id={`s-${field.key}`}
              dir="ltr"
              type={field.numeric ? "number" : field.key === "email" ? "email" : "text"}
              step={field.numeric ? "0.5" : undefined}
              min={field.numeric ? "0" : undefined}
              placeholder={field.placeholder}
              className={inputClass}
              value={values[field.key]}
              onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
            />
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="gold-btn inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-bold">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? t("admin_saving") : t("admin_save")}
        </button>
      </div>
    </form>
  );
}

"use client";

/* eslint-disable @next/next/no-img-element */

import { useState, type ChangeEvent, type FormEvent } from "react";
import { ImagePlus, Loader2, Save, Trash2, X } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import {
  CATEGORY_KEYS,
  CATEGORY_LABELS,
  STATUS_KEYS,
  STATUS_LABELS,
  type CategoryKey,
  type StatusKey,
} from "@/lib/constants";
import type { Project } from "@/lib/types";
import { FieldLabel, inputClass, ToggleField } from "./AdminUI";

export type ProjectFormValues = {
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  url: string;
  thumbnailUrl: string;
  screenshotUrl: string;
  category: CategoryKey;
  status: StatusKey;
  technologies: string[];
  isFeatured: boolean;
  isVisible: boolean;
  sortOrder: number;
};

type ProjectFormProps = {
  project: Project | null;
  onCancel: () => void;
  onSubmit: (values: ProjectFormValues) => Promise<void>;
};

export function ProjectForm({ project, onCancel, onSubmit }: ProjectFormProps) {
  const { t, lang } = useApp();
  const [form, setForm] = useState<ProjectFormValues>(() => ({
    name: project?.name ?? "",
    nameAr: project?.nameAr ?? "",
    description: project?.description ?? "",
    descriptionAr: project?.descriptionAr ?? "",
    url: project?.url ?? "",
    thumbnailUrl: project?.thumbnailUrl ?? "",
    screenshotUrl: project?.screenshotUrl ?? "",
    category: project?.category ?? "websites",
    status: project?.status ?? "completed",
    technologies: project?.technologies ?? [],
    isFeatured: project?.isFeatured ?? false,
    isVisible: project?.isVisible ?? true,
    sortOrder: project?.sortOrder ?? 0,
  }));
  const [techText, setTechText] = useState(() => (project?.technologies ?? []).join(", "));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const update = <K extends keyof ProjectFormValues>(key: K, value: ProjectFormValues[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!form.name.trim()) {
      setError(lang === "ar" ? "اسم المشروع مطلوب" : "Project name is required");
      return;
    }
    setSaving(true);
    try {
      await onSubmit({
        ...form,
        technologies: techText
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("error_generic"));
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true">
      <button type="button" aria-label={t("admin_cancel")} onClick={onCancel} className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

      <form
        onSubmit={handleSubmit}
        className="glass modal-in relative z-10 flex max-h-[92dvh] w-full max-w-3xl flex-col rounded-t-3xl shadow-2xl sm:rounded-3xl"
        style={{ backgroundColor: "var(--surface-strong)" }}
      >
        <div className="flex items-center justify-between gap-4 border-b border-line px-6 py-5">
          <h2 className="text-xl font-extrabold tracking-tight">
            {project ? t("admin_form_edit") : t("admin_form_new")}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label={t("admin_cancel")}
            className="ghost-btn flex h-9 w-9 items-center justify-center rounded-full"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="custom-scroll grid flex-1 gap-5 overflow-y-auto px-6 py-6 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="p-name">{t("f_name")} *</FieldLabel>
            <input id="p-name" className={inputClass} value={form.name} onChange={(e) => update("name", e.target.value)} required maxLength={120} />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="p-name-ar">{t("f_name_ar")}</FieldLabel>
            <input id="p-name-ar" dir="rtl" className={inputClass} value={form.nameAr} onChange={(e) => update("nameAr", e.target.value)} maxLength={120} />
          </div>

          <div className="flex flex-col gap-2 md:col-span-2">
            <FieldLabel htmlFor="p-url">{t("f_url")}</FieldLabel>
            <input id="p-url" type="url" dir="ltr" placeholder="https://" className={inputClass} value={form.url} onChange={(e) => update("url", e.target.value)} />
          </div>

          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="p-category">{t("f_category")}</FieldLabel>
            <select id="p-category" className={inputClass} value={form.category} onChange={(e) => update("category", e.target.value as CategoryKey)}>
              {CATEGORY_KEYS.map((key) => (
                <option key={key} value={key}>
                  {CATEGORY_LABELS[key][lang]}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="p-status">{t("f_status")}</FieldLabel>
            <select id="p-status" className={inputClass} value={form.status} onChange={(e) => update("status", e.target.value as StatusKey)}>
              {STATUS_KEYS.map((key) => (
                <option key={key} value={key}>
                  {STATUS_LABELS[key][lang]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="p-desc">{t("f_desc")}</FieldLabel>
            <textarea id="p-desc" rows={4} className={inputClass} value={form.description} onChange={(e) => update("description", e.target.value)} />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="p-desc-ar">{t("f_desc_ar")}</FieldLabel>
            <textarea id="p-desc-ar" dir="rtl" rows={4} className={inputClass} value={form.descriptionAr} onChange={(e) => update("descriptionAr", e.target.value)} />
          </div>

          <div className="flex flex-col gap-2 md:col-span-2">
            <FieldLabel htmlFor="p-tech">{t("f_tech")}</FieldLabel>
            <input id="p-tech" className={inputClass} value={techText} onChange={(e) => setTechText(e.target.value)} placeholder="HTML5, CSS3, JavaScript" />
          </div>

          <ImageField
            label={t("f_thumb")}
            value={form.thumbnailUrl}
            onChange={(url) => update("thumbnailUrl", url)}
          />
          <ImageField
            label={t("f_screenshot")}
            value={form.screenshotUrl}
            onChange={(url) => update("screenshotUrl", url)}
          />

          <div className="flex flex-col gap-2">
            <FieldLabel htmlFor="p-order">{t("f_order")}</FieldLabel>
            <input id="p-order" type="number" className={inputClass} value={form.sortOrder} onChange={(e) => update("sortOrder", Number(e.target.value) || 0)} />
          </div>
          <div className="flex flex-col justify-end gap-3">
            <ToggleField label={t("f_featured")} checked={form.isFeatured} onChange={(v) => update("isFeatured", v)} />
            <ToggleField label={t("f_visible")} checked={form.isVisible} onChange={(v) => update("isVisible", v)} />
          </div>

          {error ? (
            <p role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-300 md:col-span-2">
              {error}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line px-6 py-5">
          <button type="button" onClick={onCancel} className="ghost-btn rounded-full px-6 py-3 text-sm font-semibold">
            {t("admin_cancel")}
          </button>
          <button type="submit" disabled={saving} className="gold-btn inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-bold">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? t("admin_saving") : t("admin_save")}
          </button>
        </div>
      </form>
    </div>
  );
}

function ImageField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
}) {
  const { t } = useApp();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const data = new FormData();
      data.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body: data, cache: "no-store" });
      const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !json.url) throw new Error(json.error ?? t("error_generic"));
      onChange(json.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("error_generic"));
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
      <FieldLabel>{label}</FieldLabel>
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-dashed border-gold/40 bg-bg">
        {value ? (
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted">
            <ImagePlus className="h-7 w-7 text-gold" />
            <span className="text-xs">{t("f_upload")}</span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <label className="ghost-btn inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold">
          {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ImagePlus className="h-3.5 w-3.5 text-gold" />}
          {uploading ? t("f_uploading") : t("f_upload")}
          <input type="file" accept="image/*" className="sr-only" onChange={handleFile} disabled={uploading} />
        </label>
        {value ? (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-500/10 dark:text-red-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {t("f_remove")}
          </button>
        ) : null}
      </div>

      <input
        type="url"
        dir="ltr"
        aria-label={`${label} URL`}
        placeholder={t("f_or_url")}
        className={inputClass}
        value={value.startsWith("data:") ? "" : value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value.startsWith("data:") ? <p className="text-[11px] text-muted">Inline image stored with the project.</p> : null}
      {error ? <p className="text-xs text-red-600 dark:text-red-400">{error}</p> : null}
    </div>
  );
}

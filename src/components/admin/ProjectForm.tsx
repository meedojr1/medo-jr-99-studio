import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { LuImage, LuPlus, LuUpload, LuX } from "react-icons/lu";
import { api } from "@/lib/api";
import { CATEGORIES, STATUSES, TECH_SUGGESTIONS } from "@/lib/constants";
import { useApp } from "@/lib/store";
import type { Project, ProjectInput } from "@/lib/types";
import { cn } from "@/utils/cn";
import { Spinner } from "@/components/ui";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

export function Field({ label, error, children, className }: { label: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.15em] text-ink-muted">{label}</span>
      {children}
      {error && <span className="mt-1.5 block text-xs text-red-400">{error}</span>}
    </label>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "group inline-flex items-center gap-3 rounded-full border px-3 py-2 text-xs font-semibold transition-all duration-300",
        checked ? "border-gold/60 bg-gold/15 text-gold-light" : "border-line bg-glass text-ink-muted hover:border-gold/30"
      )}
    >
      <span
        className={cn(
          "relative h-5 w-9 rounded-full transition-colors duration-300",
          checked ? "gold-gradient" : "bg-ink/15"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all duration-300",
            checked ? "start-[18px]" : "start-0.5"
          )}
        />
      </span>
      {label}
    </button>
  );
}

interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  uploadLabel: string;
  uploadingLabel: string;
  removeLabel: string;
  invalidMessage: string;
  sizeMessage: string;
  onError: (msg: string) => void;
}

function ImageField({ label, value, onChange, uploadLabel, uploadingLabel, removeLabel, invalidMessage, sizeMessage, onError }: ImageFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [broken, setBroken] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!ACCEPT.split(",").includes(file.type)) return onError(invalidMessage);
    if (file.size > MAX_IMAGE_BYTES) return onError(sizeMessage);
    setUploading(true);
    try {
      const url = await api.uploadImage(file);
      setBroken(false);
      onChange(url);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.15em] text-ink-muted">{label}</span>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-line bg-surface-2 sm:w-44 sm:shrink-0">
          {value && !broken ? (
            <img src={value} alt="" onError={() => setBroken(true)} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-ink-muted">
              <LuImage className="h-6 w-6 opacity-60" />
              <span className="text-[10px]">{broken ? "⚠" : "—"}</span>
            </div>
          )}
          {uploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-gold">
              <Spinner />
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="btn-ghost inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold disabled:opacity-60"
            >
              <LuUpload className="h-3.5 w-3.5" />
              {uploading ? uploadingLabel : uploadLabel}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="inline-flex items-center gap-2 rounded-full border border-red-500/30 px-4 py-2 text-xs font-semibold text-red-400 transition-colors hover:bg-red-500/10"
              >
                <LuX className="h-3.5 w-3.5" />
                {removeLabel}
              </button>
            )}
          </div>
          <input
            ref={inputRef}
            type="file"
            accept={ACCEPT}
            className="hidden"
            onChange={(e) => void handleFile(e.target.files?.[0])}
          />
          <input
            value={value.startsWith("data:") ? "" : value}
            onChange={(e) => {
              setBroken(false);
              onChange(e.target.value.trim());
            }}
            placeholder="https://… / /uploads/…"
            className="field text-xs"
            aria-label={`${label} URL`}
          />
        </div>
      </div>
    </div>
  );
}

interface ProjectFormProps {
  initial?: Project | null;
  saving: boolean;
  onCancel: () => void;
  onSubmit: (input: ProjectInput) => void;
  onError: (msg: string) => void;
}

const EMPTY: ProjectInput = {
  title: "",
  titleAr: "",
  description: "",
  descriptionAr: "",
  url: "",
  category: "websites",
  technologies: [],
  status: "completed",
  thumbnail: "",
  screenshot: "",
  featured: false,
  visible: true,
};

export default function ProjectForm({ initial, saving, onCancel, onSubmit, onError }: ProjectFormProps) {
  const { t } = useApp();
  const [form, setForm] = useState<ProjectInput>(() =>
    initial
      ? {
          title: initial.title,
          titleAr: initial.titleAr,
          description: initial.description,
          descriptionAr: initial.descriptionAr,
          url: initial.url,
          category: initial.category,
          technologies: [...initial.technologies],
          status: initial.status,
          thumbnail: initial.thumbnail,
          screenshot: initial.screenshot,
          featured: initial.featured,
          visible: initial.visible,
        }
      : { ...EMPTY }
  );
  const [techInput, setTechInput] = useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof ProjectInput, string>>>({});

  const set = <K extends keyof ProjectInput>(key: K, value: ProjectInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const addTech = (raw: string) => {
    const parts = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!parts.length) return;
    setForm((f) => {
      const seen = new Set(f.technologies.map((x) => x.toLowerCase()));
      const next = [...f.technologies];
      parts.forEach((p) => {
        if (!seen.has(p.toLowerCase()) && next.length < 30) {
          seen.add(p.toLowerCase());
          next.push(p);
        }
      });
      return { ...f, technologies: next };
    });
    setTechInput("");
  };

  const removeTech = (tech: string) => set("technologies", form.technologies.filter((x) => x !== tech));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!form.title.trim()) next.title = t("admin.required");
    try {
      const u = new URL(form.url.trim());
      if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error();
    } catch {
      next.url = t("admin.urlRequired");
    }
    if (form.thumbnail && !form.thumbnail.startsWith("data:") && !/^(https?:\/\/|\/)/.test(form.thumbnail)) {
      next.thumbnail = t("admin.urlRequired");
    }
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    const tech = [...form.technologies];
    if (techInput.trim()) {
      techInput.split(",").forEach((x) => {
        const v = x.trim();
        if (v && !tech.some((y) => y.toLowerCase() === v.toLowerCase())) tech.push(v);
      });
    }
    onSubmit({
      ...form,
      title: form.title.trim(),
      titleAr: form.titleAr.trim(),
      description: form.description.trim(),
      descriptionAr: form.descriptionAr.trim(),
      url: form.url.trim(),
      technologies: tech,
    });
  };

  const inputCls = "field";

  return (
    <form onSubmit={submit} noValidate className="flex max-h-[calc(100svh-2rem)] flex-col">
      <div className="grid gap-6 overflow-y-auto p-6 sm:p-8 md:grid-cols-2">
        <Field label={t("admin.name")} error={errors.title} className="md:col-span-1">
          <input className={inputCls} value={form.title} onChange={(e) => set("title", e.target.value)} maxLength={120} />
        </Field>
        <Field label={t("admin.nameAr")}>
          <input className={inputCls} dir="rtl" value={form.titleAr} onChange={(e) => set("titleAr", e.target.value)} maxLength={120} />
        </Field>

        <Field label={t("admin.desc")} className="md:col-span-1">
          <textarea className={cn(inputCls, "min-h-[120px] resize-y")} value={form.description} onChange={(e) => set("description", e.target.value)} maxLength={2000} />
        </Field>
        <Field label={t("admin.descAr")}>
          <textarea className={cn(inputCls, "min-h-[120px] resize-y")} dir="rtl" value={form.descriptionAr} onChange={(e) => set("descriptionAr", e.target.value)} maxLength={2000} />
        </Field>

        <Field label={t("admin.url")} error={errors.url} className="md:col-span-2">
          <input
            className={inputCls}
            dir="ltr"
            type="url"
            inputMode="url"
            placeholder="https://"
            value={form.url}
            onChange={(e) => set("url", e.target.value)}
          />
        </Field>

        <Field label={t("admin.category")}>
          <select className={cn(inputCls, "cursor-pointer")} value={form.category} onChange={(e) => set("category", e.target.value as ProjectInput["category"])}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {t(`cat.${c}`)}
              </option>
            ))}
          </select>
        </Field>
        <Field label={t("admin.status")}>
          <select className={cn(inputCls, "cursor-pointer")} value={form.status} onChange={(e) => set("status", e.target.value as ProjectInput["status"])}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {t(`status.${s}`)}
              </option>
            ))}
          </select>
        </Field>

        <div className="md:col-span-2">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.15em] text-ink-muted">{t("admin.tech")}</span>
          <div className="glass flex min-h-[52px] flex-wrap items-center gap-2 rounded-2xl p-2">
            {form.technologies.map((tech) => (
              <span key={tech} className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 py-1 ps-3 pe-1.5 text-xs font-medium text-gold-light">
                {tech}
                <button type="button" onClick={() => removeTech(tech)} aria-label={`${t("admin.remove")} ${tech}`} className="flex h-5 w-5 items-center justify-center rounded-full hover:bg-gold/20">
                  <LuX className="h-3 w-3" />
                </button>
              </span>
            ))}
            <input
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === ",") {
                  e.preventDefault();
                  addTech(techInput);
                }
              }}
              onBlur={() => techInput.trim() && addTech(techInput)}
              list="tech-suggestions"
              placeholder="React, Node.js…"
              className="min-w-[140px] flex-1 bg-transparent px-2 py-1.5 text-sm text-ink outline-none placeholder:text-ink-muted/70"
            />
            <datalist id="tech-suggestions">
              {TECH_SUGGESTIONS.map((x) => (
                <option key={x} value={x} />
              ))}
            </datalist>
            <button type="button" onClick={() => addTech(techInput)} className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs text-gold-light hover:bg-gold/10">
              <LuPlus className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-2 text-xs text-ink-muted">{t("admin.techHint")}</p>
        </div>

        <div className="md:col-span-2 grid gap-6 md:grid-cols-2">
          <ImageField
            label={t("admin.thumb")}
            value={form.thumbnail}
            onChange={(v) => set("thumbnail", v)}
            uploadLabel={t("admin.upload")}
            uploadingLabel={t("admin.uploading")}
            removeLabel={t("admin.remove")}
            invalidMessage={t("admin.imageType")}
            sizeMessage={t("admin.imageTooLarge")}
            onError={onError}
          />
          <ImageField
            label={t("admin.shot")}
            value={form.screenshot}
            onChange={(v) => set("screenshot", v)}
            uploadLabel={t("admin.upload")}
            uploadingLabel={t("admin.uploading")}
            removeLabel={t("admin.remove")}
            invalidMessage={t("admin.imageType")}
            sizeMessage={t("admin.imageTooLarge")}
            onError={onError}
          />
        </div>
        {errors.thumbnail && <p className="-mt-4 text-xs text-red-400 md:col-span-2">{errors.thumbnail}</p>}

        <div className="flex flex-wrap gap-3 md:col-span-2">
          <Switch checked={form.featured} onChange={(v) => set("featured", v)} label={t("admin.featured")} />
          <Switch checked={form.visible} onChange={(v) => set("visible", v)} label={t("admin.visible")} />
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-line p-5 sm:flex-row sm:justify-end sm:px-8">
        <button type="button" onClick={onCancel} className="btn-ghost rounded-full px-6 py-3 text-sm font-semibold">
          {t("admin.cancel")}
        </button>
        <button type="submit" disabled={saving} className="btn-gold inline-flex items-center justify-center gap-2 rounded-full px-8 py-3 text-sm font-bold">
          {saving && <Spinner className="h-4 w-4" />}
          {saving ? t("admin.saving") : t("admin.save")}
        </button>
      </div>
    </form>
  );
}

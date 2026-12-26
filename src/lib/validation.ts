import { CATEGORY_KEYS, STATUS_KEYS, type CategoryKey, type StatusKey } from "./constants";

export class ValidationError extends Error {}

export type ProjectWriteValues = {
  name?: string;
  nameAr?: string | null;
  description?: string;
  descriptionAr?: string | null;
  url?: string | null;
  thumbnailUrl?: string | null;
  screenshotUrl?: string | null;
  category?: CategoryKey;
  technologies?: string[];
  status?: StatusKey;
  isFeatured?: boolean;
  isVisible?: boolean;
  sortOrder?: number;
};

const MAX_IMAGE_URL_LENGTH = 3_000_000; // room for small inline data URLs

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function optionalText(value: unknown, max: number, field: string): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") throw new ValidationError(`${field} must be text`);
  const trimmed = value.trim();
  if (trimmed.length > max) throw new ValidationError(`${field} is too long (max ${max})`);
  return trimmed.length ? trimmed : null;
}

function requiredText(value: unknown, max: number, field: string): string {
  const result = optionalText(value, max, field);
  if (!result) throw new ValidationError(`${field} is required`);
  return result;
}

function optionalImage(value: unknown, field: string): string | null {
  const result = optionalText(value, MAX_IMAGE_URL_LENGTH, field);
  if (!result) return null;
  const valid =
    isHttpUrl(result) || result.startsWith("/") || result.startsWith("data:image/");
  if (!valid) throw new ValidationError(`${field} must be an http(s) URL or uploaded image`);
  return result;
}

function oneOf<T extends string>(value: unknown, options: readonly T[], field: string): T {
  if (typeof value !== "string" || !(options as readonly string[]).includes(value)) {
    throw new ValidationError(`${field} is invalid`);
  }
  return value as T;
}

function parseTechnologies(value: unknown): string[] {
  let list: unknown[];
  if (value === null || value === undefined) list = [];
  else if (Array.isArray(value)) list = value;
  else if (typeof value === "string") list = value.split(",");
  else throw new ValidationError("Technologies must be a list");

  const cleaned = list
    .map((item) => String(item).trim().slice(0, 40))
    .filter((item) => item.length > 0);
  return [...new Set(cleaned)].slice(0, 20);
}

/**
 * Validates a project payload. With `partial` = true only supplied keys are returned,
 * which allows PATCH-style updates (e.g. toggling featured or changing order).
 */
export function parseProjectInput(body: unknown, partial: boolean): ProjectWriteValues {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ValidationError("Invalid request body");
  }
  const input = body as Record<string, unknown>;
  const has = (key: string) => Object.prototype.hasOwnProperty.call(input, key);
  const out: ProjectWriteValues = {};

  if (!partial || has("name")) out.name = requiredText(input.name, 120, "Project name");
  if (has("nameAr")) out.nameAr = optionalText(input.nameAr, 120, "Arabic name");
  if (has("description")) out.description = optionalText(input.description, 3000, "Description") ?? "";
  if (has("descriptionAr")) out.descriptionAr = optionalText(input.descriptionAr, 3000, "Arabic description");
  if (has("url")) {
    const url = optionalText(input.url, 500, "Project URL");
    if (url && !isHttpUrl(url)) throw new ValidationError("Project URL must start with http:// or https://");
    out.url = url;
  }
  if (has("thumbnailUrl")) out.thumbnailUrl = optionalImage(input.thumbnailUrl, "Thumbnail");
  if (has("screenshotUrl")) out.screenshotUrl = optionalImage(input.screenshotUrl, "Screenshot");
  if (has("category")) out.category = oneOf(input.category, CATEGORY_KEYS, "Category");
  if (has("status")) out.status = oneOf(input.status, STATUS_KEYS, "Status");
  if (has("technologies")) out.technologies = parseTechnologies(input.technologies);
  if (has("isFeatured")) out.isFeatured = Boolean(input.isFeatured);
  if (has("isVisible")) out.isVisible = Boolean(input.isVisible);
  if (has("sortOrder")) {
    const order = Number(input.sortOrder);
    if (!Number.isFinite(order)) throw new ValidationError("Sort order must be a number");
    out.sortOrder = Math.min(100000, Math.max(-100000, Math.round(order)));
  }

  return out;
}

export function parseId(raw: string): number {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) throw new ValidationError("Invalid project id");
  return id;
}

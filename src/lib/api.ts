import type { DataMode, Project, ProjectInput, Settings } from "./types";
import { DEFAULT_SETTINGS, SEED_PROJECTS, STATIC_AUTH } from "./constants";
import { compressImageToDataUrl } from "./image";

/**
 * Unified data layer.
 *  - "server" mode: talks to the Node API (server/server.mjs) — persistent JSON database,
 *    uploads stored on disk, admin password verified on the server.
 *  - "local" mode: used only when the API is unreachable (static hosting). Data is kept in
 *    browser storage and the admin login is verified with PBKDF2 (the password itself is never
 *    stored or shipped).
 */

const TOKEN_KEY = "medo-jr-99-admin-token";
const EXP_KEY = "medo-jr-99-admin-expires";
const LOCAL_DB_KEY = "medo-jr-99-local-db";
const SESSION_MS = 12 * 60 * 60 * 1000;

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

let mode: DataMode | null = null;
const listeners = new Set<() => void>();

export function onDataChange(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
const emitChange = () => listeners.forEach((fn) => fn());

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

function randomId() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function detectMode(): Promise<DataMode> {
  if (mode) return mode;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2500);
    const res = await fetch("/api/health", { signal: ctrl.signal, cache: "no-store" });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (data?.ok) {
        mode = "server";
        return mode;
      }
    }
  } catch {
    /* API not reachable — fall back to local mode */
  }
  mode = "local";
  return mode;
}

export const getMode = (): DataMode => mode ?? "local";

/* ---------------- session ---------------- */
function storeSession(token: string, expiresAt: string) {
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(EXP_KEY, expiresAt);
}
function clearSession() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(EXP_KEY);
}
function getToken(): string {
  return sessionStorage.getItem(TOKEN_KEY) || "";
}
function isSessionValid(): boolean {
  const token = getToken();
  const exp = Date.parse(sessionStorage.getItem(EXP_KEY) || "");
  return Boolean(token) && Number.isFinite(exp) && exp > Date.now();
}

/* ---------------- HTTP ---------------- */
async function request<T>(
  path: string,
  opts: { method?: string; json?: unknown; body?: BodyInit; contentType?: string; auth?: boolean } = {}
): Promise<T> {
  const headers = new Headers();
  let body: BodyInit | undefined = opts.body;
  if (opts.json !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(opts.json);
  } else if (opts.contentType) {
    headers.set("Content-Type", opts.contentType);
  }
  if (opts.auth) headers.set("Authorization", `Bearer ${getToken()}`);

  let res: Response;
  try {
    res = await fetch(`/api${path}`, { method: opts.method || "GET", headers, body, cache: "no-store" });
  } catch {
    throw new ApiError("Network error. Please check your connection.", 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && opts.auth) clearSession();
    throw new ApiError(data.error || `Request failed (${res.status})`, res.status);
  }
  return data as T;
}

/* ---------------- local (static fallback) store ---------------- */
interface LocalDb {
  projects: Project[];
  settings: Settings;
}

function readLocal(): LocalDb {
  try {
    const raw = localStorage.getItem(LOCAL_DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        projects: Array.isArray(parsed.projects) ? parsed.projects : [],
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
      };
    }
  } catch {
    /* corrupt storage — reseed below */
  }
  const fresh: LocalDb = { projects: structuredClone(SEED_PROJECTS), settings: { ...DEFAULT_SETTINGS } };
  writeLocal(fresh);
  return fresh;
}

function writeLocal(db: LocalDb) {
  try {
    localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(db));
  } catch {
    throw new ApiError("Browser storage is full. Use smaller images or run the Node server for unlimited storage.", 507);
  }
}

async function pbkdf2(password: string, salt: string, iterations: number): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: enc.encode(salt), iterations, hash: "SHA-256" },
    key,
    256
  );
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, "0")).join("");
}

function validateLocal(input: ProjectInput) {
  if (!input.title?.trim()) throw new ApiError("Project name is required", 400);
  try {
    const u = new URL(input.url);
    if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error();
  } catch {
    throw new ApiError("A valid project URL (https://...) is required", 400);
  }
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "project";

/* ---------------- public API ---------------- */
export const api = {
  isLoggedIn: () => isSessionValid(),

  /** Verifies the stored admin session is still valid (server-side in server mode). */
  async verifySession(): Promise<boolean> {
    if (!isSessionValid()) {
      clearSession();
      return false;
    }
    if (getMode() === "server") {
      try {
        await request("/auth/me", { auth: true });
        return true;
      } catch {
        clearSession();
        return false;
      }
    }
    return true;
  },

  async login(password: string): Promise<void> {
    if (getMode() === "server") {
      const r = await request<{ token: string; expiresAt: string }>("/auth/login", {
        method: "POST",
        json: { password },
      });
      storeSession(r.token, r.expiresAt);
      return;
    }
    const hash = await pbkdf2(password, STATIC_AUTH.salt, STATIC_AUTH.iterations);
    if (hash !== STATIC_AUTH.hash) {
      await delay(400);
      throw new ApiError("Incorrect password", 401);
    }
    storeSession(randomId(), new Date(Date.now() + SESSION_MS).toISOString());
  },

  async logout(): Promise<void> {
    if (getMode() === "server" && getToken()) {
      await request("/auth/logout", { method: "POST", auth: true }).catch(() => undefined);
    }
    clearSession();
  },

  async listProjects(): Promise<Project[]> {
    if (getMode() === "server") {
      const r = await request<{ projects: Project[] }>("/projects");
      return r.projects;
    }
    return readLocal()
      .projects.filter((p) => p.visible)
      .sort((a, b) => a.order - b.order);
  },

  async getSettings(): Promise<Settings> {
    if (getMode() === "server") {
      const r = await request<{ settings: Settings }>("/settings");
      return { ...DEFAULT_SETTINGS, ...r.settings };
    }
    return readLocal().settings;
  },

  async adminListProjects(): Promise<Project[]> {
    if (getMode() === "server") {
      const r = await request<{ projects: Project[] }>("/admin/projects", { auth: true });
      return r.projects;
    }
    requireLocalSession();
    return [...readLocal().projects].sort((a, b) => a.order - b.order);
  },

  async saveProject(input: ProjectInput, id?: string): Promise<Project> {
    if (getMode() === "server") {
      const r = await request<{ project: Project }>(id ? `/admin/projects/${id}` : "/admin/projects", {
        method: id ? "PUT" : "POST",
        json: input,
        auth: true,
      });
      emitChange();
      return r.project;
    }
    requireLocalSession();
    validateLocal(input);
    const db = readLocal();
    const now = new Date().toISOString();
    let project: Project;
    if (id) {
      const existing = db.projects.find((p) => p.id === id);
      if (!existing) throw new ApiError("Project not found", 404);
      project = { ...existing, ...input, updatedAt: now };
      db.projects = db.projects.map((p) => (p.id === id ? project : p));
    } else {
      const maxOrder = db.projects.reduce((m, p) => Math.max(m, p.order), -1);
      project = {
        id: `${slugify(input.title)}-${randomId().slice(0, 6)}`,
        ...input,
        order: maxOrder + 1,
        createdAt: now,
        updatedAt: now,
      };
      db.projects.push(project);
    }
    writeLocal(db);
    emitChange();
    return project;
  },

  async deleteProject(id: string): Promise<void> {
    if (getMode() === "server") {
      await request(`/admin/projects/${id}`, { method: "DELETE", auth: true });
    } else {
      requireLocalSession();
      const db = readLocal();
      db.projects = db.projects
        .filter((p) => p.id !== id)
        .sort((a, b) => a.order - b.order)
        .map((p, i) => ({ ...p, order: i }));
      writeLocal(db);
    }
    emitChange();
  },

  async reorderProjects(ids: string[]): Promise<void> {
    if (getMode() === "server") {
      await request("/admin/projects-order", { method: "PUT", json: { ids }, auth: true });
    } else {
      requireLocalSession();
      const db = readLocal();
      const rank = new Map(ids.map((id, i) => [id, i]));
      db.projects = [...db.projects]
        .sort((a, b) => (rank.get(a.id) ?? 1e9 + a.order) - (rank.get(b.id) ?? 1e9 + b.order))
        .map((p, i) => ({ ...p, order: i }));
      writeLocal(db);
    }
    emitChange();
  },

  async saveSettings(settings: Settings): Promise<Settings> {
    if (getMode() === "server") {
      const r = await request<{ settings: Settings }>("/admin/settings", {
        method: "PUT",
        json: settings,
        auth: true,
      });
      emitChange();
      return r.settings;
    }
    requireLocalSession();
    const db = readLocal();
    db.settings = { ...db.settings, ...settings };
    writeLocal(db);
    emitChange();
    return db.settings;
  },

  /** Uploads an image and returns its URL (server file path, or a data URL in local mode). */
  async uploadImage(file: File): Promise<string> {
    if (getMode() === "server") {
      const r = await request<{ url: string }>("/admin/upload", {
        method: "POST",
        body: file,
        contentType: file.type,
        auth: true,
      });
      return r.url;
    }
    requireLocalSession();
    return compressImageToDataUrl(file, 1400, 0.85);
  },
};

function requireLocalSession() {
  if (!isSessionValid()) throw new ApiError("Unauthorized. Please log in again.", 401);
}

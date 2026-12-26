/**
 * MEDO JR 99 — production server (zero external dependencies).
 *
 *  - Serves the built frontend from ./dist (SPA fallback so /admin works on refresh)
 *  - Persistent project/settings database  -> ./data/db.json  (atomic writes)
 *  - Persistent image uploads              -> ./data/uploads/
 *  - Server-side admin authentication:
 *      * password is NEVER stored in plain text (scrypt + random salt)
 *      * signed, expiring HMAC session tokens, server-side logout revocation
 *      * login rate limiting per IP
 *
 * Run:   npm run build && node server/server.mjs
 * Env:   PORT=3000
 *        DATA_DIR=/path/to/persistent/storage        (default: ./data)
 *        ADMIN_PASSWORD=...                          (optional, hashed at startup)
 *        ADMIN_PASSWORD_HASH=saltHex:hashHex         (optional, preferred for production)
 *        SESSION_SECRET=...                          (optional, otherwise generated once)
 */
import http from "node:http";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, "..");
const DIST = path.join(ROOT, "dist");
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(ROOT, "data"));
const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
const DB_FILE = path.join(DATA_DIR, "db.json");
const SECRET_FILE = path.join(DATA_DIR, ".session-secret");
const PORT = Number(process.env.PORT) || 3000;
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const MAX_JSON_BYTES = 1024 * 1024;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 8;

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

/* ------------------------------------------------------------------ */
/* Admin password (hashed with scrypt; the plaintext is not stored)    */
/* ------------------------------------------------------------------ */
const SCRYPT_OPTS = { N: 16384, r: 8, p: 1 };
// scrypt hash of the initial administrator password (salted).
const DEFAULT_SALT = "ef5e263e168bbc2ae9dd7fae9516e64c";
const DEFAULT_HASH =
  "91728b958b5c97aebfcecc058baad8a4915d9e7d9e2279e7488abe69a3664de4d96ec4d79da43a4bc1f93705adf2441c1ee85db420485b4476f08194bca1efbc";

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(String(password), salt, 64, SCRYPT_OPTS).toString("hex");
  return { salt, hash };
}

function loadCredential() {
  if (process.env.ADMIN_PASSWORD_HASH && process.env.ADMIN_PASSWORD_HASH.includes(":")) {
    const [salt, hash] = process.env.ADMIN_PASSWORD_HASH.split(":");
    return { salt, hash };
  }
  if (process.env.ADMIN_PASSWORD) return hashPassword(process.env.ADMIN_PASSWORD);
  return { salt: DEFAULT_SALT, hash: DEFAULT_HASH };
}
const CREDENTIAL = loadCredential();

function verifyPassword(password) {
  if (typeof password !== "string" || password.length === 0 || password.length > 256) return false;
  const { hash } = hashPassword(password, CREDENTIAL.salt);
  const a = Buffer.from(hash, "hex");
  const b = Buffer.from(CREDENTIAL.hash, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/* ------------------------------------------------------------------ */
/* Session tokens (HMAC-signed, expiring, revocable on logout)          */
/* ------------------------------------------------------------------ */
function loadSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  try {
    return fs.readFileSync(SECRET_FILE, "utf8").trim();
  } catch {
    const secret = crypto.randomBytes(32).toString("hex");
    fs.writeFileSync(SECRET_FILE, secret, { mode: 0o600 });
    return secret;
  }
}
const SECRET = loadSecret();
const revoked = new Map(); // token -> expiry (ms)

function sign(payload) {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("base64url");
}

function issueToken() {
  const exp = Date.now() + TOKEN_TTL_MS;
  const payload = Buffer.from(
    JSON.stringify({ sub: "admin", exp, n: crypto.randomBytes(8).toString("hex") })
  ).toString("base64url");
  return { token: `${payload}.${sign(payload)}`, expiresAt: new Date(exp).toISOString() };
}

function verifyToken(token) {
  if (typeof token !== "string" || token.length > 1024) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = sign(payload);
  if (sig.length !== expected.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
  if (revoked.has(token)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return data.sub === "admin" && typeof data.exp === "number" && data.exp > Date.now();
  } catch {
    return false;
  }
}

function bearer(req) {
  const h = req.headers.authorization || "";
  return h.startsWith("Bearer ") ? h.slice(7).trim() : "";
}

function requireAuth(req) {
  if (!verifyToken(bearer(req))) throw httpError(401, "Unauthorized. Please log in again.");
}

/* Login rate limiting (per client IP) */
const attempts = new Map();
function clientIp(req) {
  return String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown").split(",")[0].trim();
}
function isLimited(ip) {
  const rec = attempts.get(ip);
  if (!rec || rec.resetAt < Date.now()) return false;
  return rec.count >= LOGIN_MAX_ATTEMPTS;
}
function recordFailure(ip) {
  const now = Date.now();
  let rec = attempts.get(ip);
  if (!rec || rec.resetAt < now) rec = { count: 0, resetAt: now + LOGIN_WINDOW_MS };
  rec.count += 1;
  attempts.set(ip, rec);
}

/* ------------------------------------------------------------------ */
/* Persistent database                                                  */
/* ------------------------------------------------------------------ */
const DEFAULT_SETTINGS = {
  ownerName: "Medo JR 99",
  email: "hello@example.com",
  whatsapp: "+10000000000",
  github: "https://github.com/meedojr1",
  linkedin: "",
  x: "",
  instagram: "",
  yearsExperience: 1.5,
};

const SEED_PROJECTS = [
  {
    id: "medo-jr-99-islamic",
    title: "MEDO JR 99 ISLAMIC",
    titleAr: "ميدو جونيور 99 الإسلامي",
    description:
      "A modern Islamic website designed as a clean, fast and elegant digital space, with a responsive interface that looks and works beautifully on every device.",
    descriptionAr:
      "موقع إسلامي حديث صُمم كمساحة رقمية أنيقة وسريعة، بواجهة متجاوبة تبدو وتعمل بشكل رائع على جميع الأجهزة.",
    url: "https://meedojr1.github.io/MEDO-JR-99-ISLAMIC/",
    category: "islamic",
    technologies: ["HTML5", "CSS3", "JavaScript", "Responsive Design"],
    status: "completed",
    thumbnail: "https://image.thum.io/get/width/1200/crop/750/https://meedojr1.github.io/MEDO-JR-99-ISLAMIC/",
    screenshot: "",
    featured: true,
    visible: true,
    order: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const CATEGORIES = ["websites", "stores", "webapps", "islamic", "dashboards", "experimental", "other"];
const STATUSES = ["completed", "in-development", "coming-soon"];

let db = { projects: [], settings: { ...DEFAULT_SETTINGS } };

function loadDb() {
  try {
    const raw = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
    db = {
      projects: Array.isArray(raw.projects) ? raw.projects : [],
      settings: { ...DEFAULT_SETTINGS, ...(raw.settings || {}) },
    };
  } catch (err) {
    if (err.code !== "ENOENT") console.error("Database unreadable, starting fresh copy:", err.message);
    db = { projects: structuredClone(SEED_PROJECTS), settings: { ...DEFAULT_SETTINGS } };
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
  }
}

let writeChain = Promise.resolve();
function persist() {
  const run = writeChain.then(async () => {
    const tmp = `${DB_FILE}.${process.pid}.tmp`;
    await fsp.writeFile(tmp, JSON.stringify(db, null, 2));
    await fsp.rename(tmp, DB_FILE);
  });
  writeChain = run.catch(() => {});
  return run;
}

/* ------------------------------------------------------------------ */
/* Validation                                                           */
/* ------------------------------------------------------------------ */
function httpError(status, message) {
  const e = new Error(message);
  e.status = status;
  return e;
}

const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function cleanHttpUrl(v, allowEmpty = true) {
  const s = str(v, 500);
  if (!s) return allowEmpty ? "" : null;
  try {
    const u = new URL(s);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

function cleanImage(v) {
  const s = str(v, 500);
  if (!s) return "";
  if (/^\/uploads\/[a-zA-Z0-9-]+\.(jpg|png|webp|gif)$/.test(s)) return s;
  return cleanHttpUrl(s) || "";
}

function cleanTechnologies(v) {
  const list = Array.isArray(v) ? v : typeof v === "string" ? v.split(",") : [];
  const seen = new Set();
  const out = [];
  for (const item of list) {
    const t = str(item, 40);
    const key = t.toLowerCase();
    if (t && !seen.has(key)) {
      seen.add(key);
      out.push(t);
    }
  }
  return out.slice(0, 30);
}

function cleanProject(input) {
  if (!input || typeof input !== "object") throw httpError(400, "Invalid project data");
  const errors = [];
  const title = str(input.title, 120);
  if (!title) errors.push("Project name is required");
  const url = cleanHttpUrl(input.url, false);
  if (!url) errors.push("A valid project URL (https://...) is required");
  if (!CATEGORIES.includes(input.category)) errors.push("Invalid category");
  if (!STATUSES.includes(input.status)) errors.push("Invalid status");
  if (errors.length) throw httpError(400, errors.join(". "));
  return {
    title,
    titleAr: str(input.titleAr, 120),
    description: str(input.description, 2000),
    descriptionAr: str(input.descriptionAr, 2000),
    url,
    category: input.category,
    status: input.status,
    technologies: cleanTechnologies(input.technologies),
    thumbnail: cleanImage(input.thumbnail),
    screenshot: cleanImage(input.screenshot),
    featured: input.featured === true,
    visible: input.visible !== false,
  };
}

function cleanSettings(input) {
  if (!input || typeof input !== "object") throw httpError(400, "Invalid settings");
  const years = Number(input.yearsExperience);
  const phone = str(input.whatsapp, 40).replace(/[^\d+]/g, "");
  const email = str(input.email, 120);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw httpError(400, "Invalid email address");
  const link = (k) => {
    const v = cleanHttpUrl(input[k], true);
    if (v === null) throw httpError(400, `Invalid URL for ${k}`);
    return v;
  };
  return {
    ownerName: str(input.ownerName, 80) || DEFAULT_SETTINGS.ownerName,
    email,
    whatsapp: phone,
    github: link("github"),
    linkedin: link("linkedin"),
    x: link("x"),
    instagram: link("instagram"),
    yearsExperience: Number.isFinite(years) ? Math.min(Math.max(years, 0), 50) : DEFAULT_SETTINGS.yearsExperience,
  };
}

function makeId(title) {
  const slug = title
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `${slug || "project"}-${crypto.randomBytes(3).toString("hex")}`;
}

const sortByOrder = (a, b) => a.order - b.order;
const publicProjects = () => db.projects.filter((p) => p.visible).sort(sortByOrder);
const adminProjects = () => [...db.projects].sort(sortByOrder);
const nextOrder = () => db.projects.reduce((m, p) => Math.max(m, p.order), -1) + 1;

/* ------------------------------------------------------------------ */
/* HTTP helpers                                                         */
/* ------------------------------------------------------------------ */
const BASE_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin",
};

function sendJson(res, status, body) {
  res.writeHead(status, { ...BASE_HEADERS, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const declared = Number(req.headers["content-length"] || 0);
    if (declared > limit) return reject(httpError(413, "File or request is too large"));
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(httpError(413, "File or request is too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

async function readJson(req) {
  const buf = await readBody(req, MAX_JSON_BYTES);
  if (!buf.length) return {};
  try {
    return JSON.parse(buf.toString("utf8"));
  } catch {
    throw httpError(400, "Malformed JSON body");
  }
}

const IMAGE_TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };

function matchesImageSignature(buf, ext) {
  if (ext === "jpg") return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (ext === "png") return buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (ext === "gif") return buf.subarray(0, 4).toString("ascii") === "GIF8";
  if (ext === "webp") return buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP";
  return false;
}

async function handleUpload(req) {
  const type = String(req.headers["content-type"] || "").split(";")[0].trim().toLowerCase();
  const ext = IMAGE_TYPES[type];
  if (!ext) throw httpError(415, "Unsupported image type. Use JPG, PNG, WEBP or GIF.");
  const buf = await readBody(req, MAX_UPLOAD_BYTES);
  if (!buf.length) throw httpError(400, "Empty file");
  if (!matchesImageSignature(buf, ext)) throw httpError(400, "File content does not match its type");
  const name = `${crypto.randomUUID()}.${ext}`;
  await fsp.writeFile(path.join(UPLOAD_DIR, name), buf);
  return { url: `/uploads/${name}` };
}

/* ------------------------------------------------------------------ */
/* API                                                                  */
/* ------------------------------------------------------------------ */
async function handleAdmin(req, res, url) {
  const p = url.pathname;
  const method = req.method;

  const projectMatch = p.match(/^\/api\/admin\/projects(?:\/([\w-]+))?$/);
  if (projectMatch) {
    const id = projectMatch[1];
    if (method === "GET" && !id) return sendJson(res, 200, { projects: adminProjects() });

    if (method === "POST" && !id) {
      const data = cleanProject(await readJson(req));
      const now = new Date().toISOString();
      const project = { id: makeId(data.title), ...data, order: nextOrder(), createdAt: now, updatedAt: now };
      db.projects.push(project);
      await persist();
      return sendJson(res, 201, { project });
    }

    const existing = id && db.projects.find((x) => x.id === id);
    if (!existing) throw httpError(404, "Project not found");

    if (method === "PUT") {
      const data = cleanProject(await readJson(req));
      Object.assign(existing, data, { updatedAt: new Date().toISOString() });
      await persist();
      return sendJson(res, 200, { project: existing });
    }
    if (method === "DELETE") {
      db.projects = db.projects.filter((x) => x.id !== id);
      db.projects.sort(sortByOrder).forEach((x, i) => (x.order = i));
      await persist();
      return sendJson(res, 200, { ok: true });
    }
  }

  if (method === "PUT" && p === "/api/admin/projects-order") {
    const body = await readJson(req);
    const ids = Array.isArray(body.ids) ? body.ids.map(String) : null;
    if (!ids) throw httpError(400, "ids must be an array");
    const rank = new Map(ids.map((id, i) => [id, i]));
    db.projects
      .sort((a, b) => (rank.has(a.id) ? rank.get(a.id) : 1e9 + a.order) - (rank.has(b.id) ? rank.get(b.id) : 1e9 + b.order))
      .forEach((x, i) => (x.order = i));
    await persist();
    return sendJson(res, 200, { projects: adminProjects() });
  }

  if (method === "PUT" && p === "/api/admin/settings") {
    db.settings = { ...db.settings, ...cleanSettings(await readJson(req)) };
    await persist();
    return sendJson(res, 200, { settings: db.settings });
  }

  if (method === "POST" && p === "/api/admin/upload") {
    return sendJson(res, 201, await handleUpload(req));
  }

  throw httpError(404, "Not found");
}

async function handleApi(req, res, url) {
  const p = url.pathname;
  const method = req.method;

  if (method === "GET" && p === "/api/health") return sendJson(res, 200, { ok: true, mode: "server" });
  if (method === "GET" && p === "/api/projects") return sendJson(res, 200, { projects: publicProjects() });
  if (method === "GET" && p === "/api/settings") return sendJson(res, 200, { settings: db.settings });

  if (method === "POST" && p === "/api/auth/login") {
    const ip = clientIp(req);
    if (isLimited(ip)) throw httpError(429, "Too many login attempts. Please wait 15 minutes and try again.");
    const body = await readJson(req);
    if (!verifyPassword(body.password)) {
      recordFailure(ip);
      await new Promise((r) => setTimeout(r, 400)); // slow down brute force
      throw httpError(401, "Incorrect password");
    }
    attempts.delete(ip);
    return sendJson(res, 200, issueToken());
  }

  if (method === "POST" && p === "/api/auth/logout") {
    const token = bearer(req);
    if (token) revoked.set(token, Date.now() + TOKEN_TTL_MS);
    return sendJson(res, 200, { ok: true });
  }

  if (method === "GET" && p === "/api/auth/me") {
    requireAuth(req);
    return sendJson(res, 200, { ok: true });
  }

  if (p.startsWith("/api/admin/")) {
    requireAuth(req);
    return handleAdmin(req, res, url);
  }

  throw httpError(404, "Not found");
}

/* ------------------------------------------------------------------ */
/* Static files                                                         */
/* ------------------------------------------------------------------ */
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

function streamFile(req, res, filePath, cacheControl) {
  const type = MIME[path.extname(filePath).toLowerCase()] || "application/octet-stream";
  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) return sendJson(res, 404, { error: "Not found" });
    res.writeHead(200, {
      ...BASE_HEADERS,
      "Content-Type": type,
      "Content-Length": stat.size,
      "Cache-Control": cacheControl,
    });
    if (req.method === "HEAD") return res.end();
    fs.createReadStream(filePath).pipe(res);
  });
}

function serveUpload(req, res, rel) {
  const file = path.resolve(UPLOAD_DIR, rel);
  if (!file.startsWith(UPLOAD_DIR + path.sep)) return sendJson(res, 403, { error: "Forbidden" });
  streamFile(req, res, file, "public, max-age=31536000, immutable");
}

function serveDist(req, res, pathname) {
  const indexFile = path.join(DIST, "index.html");
  if (!fs.existsSync(indexFile)) {
    res.writeHead(503, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Build not found. Run `npm run build` first.");
  }
  const rel = decodeURIComponent(pathname).replace(/^\/+/, "");
  const file = path.resolve(DIST, rel);
  if (rel && file.startsWith(DIST + path.sep) && fs.existsSync(file) && fs.statSync(file).isFile()) {
    const cache = rel.startsWith("assets/") ? "public, max-age=31536000, immutable" : "no-cache";
    return streamFile(req, res, file, cache);
  }
  // SPA fallback (e.g. /admin)
  return streamFile(req, res, indexFile, "no-cache");
}

/* ------------------------------------------------------------------ */
/* Server                                                               */
/* ------------------------------------------------------------------ */
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", "http://localhost");
    if (url.pathname.startsWith("/api/")) return await handleApi(req, res, url);
    if (url.pathname.startsWith("/uploads/")) {
      return serveUpload(req, res, decodeURIComponent(url.pathname.slice("/uploads/".length)));
    }
    if (req.method !== "GET" && req.method !== "HEAD") return sendJson(res, 405, { error: "Method not allowed" });
    return serveDist(req, res, url.pathname);
  } catch (err) {
    const status = err.status || (err instanceof URIError ? 400 : 500);
    if (status >= 500) console.error("[server error]", err);
    if (!res.headersSent) sendJson(res, status, { error: status >= 500 ? "Internal server error" : err.message });
    else res.end();
  }
});

loadDb();
server.listen(PORT, () => {
  console.log(`MEDO JR 99 running on http://localhost:${PORT}`);
  console.log(`Data directory: ${DATA_DIR}`);
});

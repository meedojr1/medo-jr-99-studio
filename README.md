# MEDO JR 99 — Digital Studio Platform

Premium showcase and admin platform for **MEDO JR 99** (Digital Studio & Web Development).
React + Vite + Tailwind CSS frontend, with a dependency-free Node server for the persistent
database, image uploads and server-side admin authentication.

## Run (full mode: database + uploads + server-side auth)

```bash
npm install
npm run build                 # builds the frontend into dist/
node server/server.mjs        # http://localhost:3000  (PORT=8080 to change)
```

Open `http://localhost:3000`. The admin area lives at `/admin` (link is in the footer).

| Path | Purpose |
| --- | --- |
| `data/db.json` | Persistent project & settings database (written atomically) |
| `data/uploads/` | Persistent image uploads (JPG, PNG, WEBP, GIF; max 5 MB; content-checked) |
| `data/.session-secret` | Auto-generated token signing key (or set `SESSION_SECRET`) |

## Admin password

The initial password is `1632010`. It is **never stored in plain text**: the server keeps a
salted scrypt hash. To change it, generate a new hash and start the server with it:

```bash
node -e 'const c=require("crypto");const s=c.randomBytes(16).toString("hex");console.log(s+":"+c.scryptSync("NEW_PASSWORD",s,64,{N:16384,r:8,p:1}).toString("hex"))'
ADMIN_PASSWORD_HASH="<salt>:<hash>" node server/server.mjs
```

Or pass `ADMIN_PASSWORD=...` (hashed in memory at startup). Login attempts are rate-limited
(8 attempts per 15 minutes per IP), sessions are HMAC-signed tokens that expire after 12 hours,
and logout revokes the token on the server.

## Static hosting fallback

If only the built `dist/` folder is hosted (no Node server), the site still works in
**static mode**: projects and settings are stored in the visitor's browser storage, and the admin
password is verified in the browser with PBKDF2-SHA256 (600k iterations). This mode is convenient
for previews, but **the Node server is required** for a shared database, shared uploads and
truly server-side authentication.

## Managing projects

Open `/admin` → **Projects**:

- Add / edit / delete projects (English and Arabic name and description, URL, category, status,
  technologies, thumbnail and screenshot uploads or image URLs).
- Toggle **Featured** and **Visible on site**, and reorder with the arrows.
- **Site Settings** controls years of experience and contact / social links. Placeholder values
  are flagged on the site until replaced.

Only the verified MEDO JR 99 ISLAMIC project is seeded. All other projects are added from the dashboard.

## Structure

```
server/server.mjs        API, static hosting, auth, database and uploads
src/lib/api.ts           data layer (server API with static-mode fallback)
src/lib/store.tsx        language / theme / data providers and router
src/lib/i18n.ts          English & Arabic dictionary (RTL aware)
src/components/          public site sections (Hero, Projects, Featured, About, …)
src/pages/               HomePage, AdminLogin, AdminDashboard
```

# MEDO JR 99 — Digital Studio Platform

Premium bilingual (English / Arabic, RTL-ready) portfolio and project-management platform for the
**MEDO JR 99** digital studio. Built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS 4**,
**PostgreSQL (Neon)** via **Drizzle ORM**, and **Vercel Blob** for image uploads.

Tagline: *Imagine. Create. Develop.*

## Features

- Animated hero, live statistics (computed from the database), featured projects, and a filterable,
  searchable project gallery with a details modal and external "View Project" links.
- Dark mode by default with a light-mode toggle; English and Arabic with full RTL layout.
- Admin dashboard (`/admin`): add, edit, delete projects; upload thumbnails/screenshots; set category,
  status, technologies, featured flag, visibility, and sort order; edit contact/social settings.
- Server-side admin authentication with an HMAC-signed, HTTP-only session cookie. All admin API routes
  are protected and a logout action is included.

## Environment variables

| Name                     | Required | Purpose                                                                 |
| ------------------------ | -------- | ----------------------------------------------------------------------- |
| `DATABASE_URL`           | yes      | PostgreSQL connection string (Neon: include `?sslmode=require`).        |
| `ADMIN_PASSWORD`         | yes      | Admin login password (setup default: `1632010` — change it in production). |
| `SESSION_SECRET`         | yes      | Long random string (32+ chars) used to sign admin sessions.             |
| `BLOB_READ_WRITE_TOKEN`  | optional | Enables Vercel Blob uploads (up to 5 MB). Without it, images up to 1 MB are stored inline as data URLs. |

Copy `.env.example` to `.env` for local development. Never commit `.env*` files (they are git-ignored).

Generate a session secret with:

```bash
openssl rand -hex 32
```

## Local development

```bash
npm install
npx drizzle-kit push      # creates the tables (projects, site_settings)
npm run dev
```

The first request seeds the single real project, **MEDO JR 99 ISLAMIC**
(https://meedojr1.github.io/MEDO-JR-99-ISLAMIC/), as a featured project. No other sample data is created.

Admin area: `http://localhost:3000/admin` (footer link: "Admin").

## Deploying to Vercel with Neon

1. Create a Neon Postgres database and copy its connection string.
2. Push the schema once from your machine: `DATABASE_URL="<neon-url>" npx drizzle-kit push`.
3. In Vercel, import this repository and set `DATABASE_URL`, `ADMIN_PASSWORD`, `SESSION_SECRET`
   (and optionally `BLOB_READ_WRITE_TOKEN` after creating a Vercel Blob store).
4. Deploy. Pages that read data are rendered dynamically, so admin changes appear on the public site immediately.

## Scripts

- `npm run dev` — development server
- `npm run build` — production build (TypeScript + ESLint clean)
- `npm run start` — run the production build locally
- `npm run lint` — ESLint

## Project structure

```
src/
  app/
    page.tsx                  Public homepage
    admin/page.tsx            Admin (login gate + dashboard)
    api/projects/             Public project list
    api/admin/*               Protected admin routes (login, logout, projects, reorder, upload, settings)
  components/
    site/                     Public sections (Hero, Stats, Projects, About, Services, Contact, Footer…)
    admin/                    Login, dashboard, project form, settings form
    providers/                Language + theme context
  db/                         Drizzle client and schema
  lib/                        Auth, validation, data access, i18n, constants
```

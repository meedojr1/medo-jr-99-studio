import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { projects, siteSettings } from "@/db/schema";
import {
  DEFAULT_SETTINGS,
  ISLAMIC_PROJECT_URL,
  SEED_FLAG_KEY,
  SETTING_KEYS,
  type CategoryKey,
  type StatusKey,
} from "./constants";
import type { Project, SiteSettings, Stats } from "./types";

type ProjectRow = typeof projects.$inferSelect;

export function toProject(row: ProjectRow): Project {
  return {
    id: row.id,
    name: row.name,
    nameAr: row.nameAr,
    description: row.description,
    descriptionAr: row.descriptionAr,
    url: row.url,
    thumbnailUrl: row.thumbnailUrl,
    screenshotUrl: row.screenshotUrl,
    category: row.category as CategoryKey,
    technologies: row.technologies ?? [],
    status: row.status as StatusKey,
    isFeatured: row.isFeatured,
    isVisible: row.isVisible,
    sortOrder: row.sortOrder,
  };
}

let seedChecked = false;

/**
 * Seeds the single real project (MEDO JR 99 ISLAMIC) exactly once.
 * A flag row in site_settings prevents re-seeding if the admin later deletes it.
 */
async function ensureSeeded(): Promise<void> {
  if (seedChecked) return;

  const flag = await db
    .select({ key: siteSettings.key })
    .from(siteSettings)
    .where(eq(siteSettings.key, SEED_FLAG_KEY))
    .limit(1);

  if (flag.length === 0) {
    const existing = await db
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.url, ISLAMIC_PROJECT_URL))
      .limit(1);

    if (existing.length === 0) {
      await db.insert(projects).values({
        name: "MEDO JR 99 ISLAMIC",
        nameAr: "ميدو جونيور 99 الإسلامي",
        description:
          "An Islamic website developed by Medo JR 99, presented as the studio's featured flagship project.",
        descriptionAr: "موقع إسلامي من تطوير ميدو جونيور 99، ويُعرض كمشروع مميز في الاستوديو.",
        url: ISLAMIC_PROJECT_URL,
        category: "islamic-websites",
        technologies: ["HTML5", "CSS3", "JavaScript"],
        status: "completed",
        isFeatured: true,
        isVisible: true,
        sortOrder: 0,
      });
    }

    await db
      .insert(siteSettings)
      .values({ key: SEED_FLAG_KEY, value: "1" })
      .onConflictDoNothing();
  }

  seedChecked = true;
}

/** Public list: visible projects only, ordered by admin-defined sort order. */
export async function getPublicProjects(): Promise<Project[]> {
  await ensureSeeded();
  const rows = await db
    .select()
    .from(projects)
    .where(eq(projects.isVisible, true))
    .orderBy(asc(projects.sortOrder), desc(projects.id));
  return rows.map(toProject);
}

/** Admin list: every project, including hidden ones. */
export async function getAdminProjects(): Promise<Project[]> {
  await ensureSeeded();
  const rows = await db
    .select()
    .from(projects)
    .orderBy(asc(projects.sortOrder), desc(projects.id));
  return rows.map(toProject);
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const rows = await db.select().from(siteSettings);
  const result: SiteSettings = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    if ((SETTING_KEYS as readonly string[]).includes(row.key)) {
      result[row.key as keyof SiteSettings] = row.value;
    }
  }
  return result;
}

/** Statistics are derived from the database on every request so they always stay accurate. */
export function computeStats(visibleProjects: Project[], settings: SiteSettings): Stats {
  const technologies = new Set<string>();
  for (const project of visibleProjects) {
    for (const tech of project.technologies) {
      technologies.add(tech.trim().toLowerCase());
    }
  }
  const years = Number.parseFloat(settings.experience_years);
  return {
    totalProjects: visibleProjects.length,
    completedProjects: visibleProjects.filter((p) => p.status === "completed").length,
    technologiesUsed: technologies.size,
    yearsExperience: Number.isFinite(years) ? years : 0,
  };
}

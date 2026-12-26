import type { Category, ProjectStatus, Project, Settings } from "./types";

export const CATEGORIES: Category[] = [
  "websites",
  "stores",
  "webapps",
  "islamic",
  "dashboards",
  "experimental",
  "other",
];

export const STATUSES: ProjectStatus[] = ["completed", "in-development", "coming-soon"];

export const TECH_SUGGESTIONS = [
  "HTML5",
  "CSS3",
  "JavaScript",
  "TypeScript",
  "React",
  "Vite",
  "Tailwind CSS",
  "Node.js",
  "Express",
  "Python",
  "Flask",
  "MongoDB",
  "PostgreSQL",
  "GitHub Pages",
  "REST APIs",
  "Responsive Design",
  "Firebase",
  "Stripe",
  "Chart.js",
];

export const DEFAULT_SETTINGS: Settings = {
  ownerName: "Medo JR 99",
  email: "hello@example.com",
  whatsapp: "+10000000000",
  github: "https://github.com/meedojr1",
  linkedin: "",
  x: "",
  instagram: "",
  yearsExperience: 1.5,
};

/** Only verified, real project data is seeded. Add new projects from the admin dashboard. */
export const SEED_PROJECTS: Project[] = [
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
    thumbnail:
      "https://image.thum.io/get/width/1200/crop/750/https://meedojr1.github.io/MEDO-JR-99-ISLAMIC/",
    screenshot: "",
    featured: true,
    visible: true,
    order: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
];

/* Static-hosting fallback credentials (PBKDF2-SHA256, 600k iterations).
   Used ONLY when the Node server (server/server.mjs) is not reachable. */
export const STATIC_AUTH = {
  salt: "medo-jr-99-static-admin-v1",
  hash: "0c1e0f76d5510e5043503bab63829c444432605bcb5a80c2d9bdc0deffa1a829",
  iterations: 600000,
};

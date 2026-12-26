import type { CategoryKey, SettingKey, StatusKey } from "./constants";

export type Project = {
  id: number;
  name: string;
  nameAr: string | null;
  description: string;
  descriptionAr: string | null;
  url: string | null;
  thumbnailUrl: string | null;
  screenshotUrl: string | null;
  category: CategoryKey;
  technologies: string[];
  status: StatusKey;
  isFeatured: boolean;
  isVisible: boolean;
  sortOrder: number;
};

export type SiteSettings = Record<SettingKey, string>;

export type Stats = {
  totalProjects: number;
  completedProjects: number;
  technologiesUsed: number;
  yearsExperience: number;
};

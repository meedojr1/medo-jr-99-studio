export type Category =
  | "websites"
  | "stores"
  | "webapps"
  | "islamic"
  | "dashboards"
  | "experimental"
  | "other";

export type ProjectStatus = "completed" | "in-development" | "coming-soon";

export interface Project {
  id: string;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  url: string;
  category: Category;
  technologies: string[];
  status: ProjectStatus;
  thumbnail: string;
  screenshot: string;
  featured: boolean;
  visible: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export type ProjectInput = Pick<
  Project,
  | "title"
  | "titleAr"
  | "description"
  | "descriptionAr"
  | "url"
  | "category"
  | "technologies"
  | "status"
  | "thumbnail"
  | "screenshot"
  | "featured"
  | "visible"
>;

export interface Settings {
  ownerName: string;
  email: string;
  whatsapp: string;
  github: string;
  linkedin: string;
  x: string;
  instagram: string;
  yearsExperience: number;
}

export type DataMode = "server" | "local";

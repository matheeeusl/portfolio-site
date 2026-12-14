export type Locale = "en" | "pt-BR";

export interface LocalizedString {
  en: string;
  "pt-BR": string;
}

export interface PersonalInfo {
  name: string;
  title: LocalizedString;
  location: string;
  email: string;
  github: string;
  linkedin: string;
  bio: LocalizedString;
}

export interface Experience {
  id: string;
  company: string;
  role: LocalizedString;
  startDate: string;
  endDate: string | null;
  summary: LocalizedString;
  highlights: LocalizedString[];
  technologies: string[];
}

export interface Project {
  id: string;
  title: string;
  description: LocalizedString;
  technologies: string[];
  githubUrl: string;
  liveUrl?: string;
  imageUrl?: string;
  featured: boolean;
  wip?: boolean;
  hidden?: boolean;
}

export interface Skill {
  name: string;
  category: SkillCategory;
}

export interface Education {
  id: string;
  institution: LocalizedString;
  degree: LocalizedString;
  startYear: number;
  endYear: number | null;
  description: LocalizedString;
}

export interface Volunteer {
  id: string;
  organization: LocalizedString;
  role: LocalizedString;
  description: LocalizedString;
}

export type SkillCategory =
  | "frontend"
  | "backend"
  | "state"
  | "testing"
  | "ecommerce"
  | "devops";

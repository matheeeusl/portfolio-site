export type Locale = "en" | "pt-BR";

export interface LocalizedString {
  en: string;
  "pt-BR": string;
}

/** A postal address, as structured data (schema.org PostalAddress). */
export interface Address {
  locality: string;
  region: string;
  /** ISO 3166-1 alpha-2 country code, e.g. BR. */
  country: string;
}

export interface PersonalInfo {
  name: string;
  title: LocalizedString;
  /** Display text for the location. */
  location: string;
  /** The same location as structured data. */
  address: Address;
  email: string;
  github: string;
  linkedin: string;
  bio: LocalizedString;
}

/**
 * A project done within a job.
 * Not shown on the site yet. Kept on purpose for future use: do not remove as unused.
 */
export interface ExperienceProject {
  name: string;
  description: LocalizedString;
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
  /** Projects done within this job. Not shown on the site yet. Kept on purpose for future use: do not remove as unused. */
  projects?: ExperienceProject[];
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
  /** Not shown on the site yet. Kept on purpose for future use: do not remove as unused. */
  level: SkillLevel;
}

export interface Education {
  id: string;
  institution: LocalizedString;
  degree: LocalizedString;
  startYear: number;
  endYear: number | null;
  /** Not shown on the site yet. Kept on purpose for future use: do not remove as unused. */
  location: string;
  description: LocalizedString;
}

export interface Volunteer {
  id: string;
  organization: LocalizedString;
  role: LocalizedString;
  /** Not shown on the site yet. Kept on purpose for future use: do not remove as unused. */
  startDate: string;
  /** No end date means the role is ongoing. Not shown on the site yet. Kept on purpose for future use: do not remove as unused. */
  endDate: string | null;
  description: LocalizedString;
}

export type SkillCategory =
  | "frontend"
  | "backend"
  | "state"
  | "testing"
  | "ecommerce"
  | "devops";

export type SkillLevel = "beginner" | "intermediate" | "advanced" | "expert";

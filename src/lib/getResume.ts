import {
  education,
  personalInfo,
  projects,
  resumePdfs,
  skills,
} from "@/data/resume";
import type {
  Education,
  Locale,
  PersonalInfo,
  Project,
  Skill,
  SkillCategory,
} from "@/types";

export interface ResumeData {
  personalInfo: PersonalInfo;
  education: Education[];
  projects: Project[];
  resumePdfs: Record<Locale, string>;
  skills: Skill[];
}

/** A start and optional end. An entry with no end is ongoing. */
export interface Period {
  start: string;
  end: string | null;
  ongoing: boolean;
}

export interface PersonalInfoView {
  name: string;
  title: string;
  location: string;
  email: string;
  github: string;
  linkedin: string;
  bio: string;
}

export interface EducationView {
  id: string;
  institution: string;
  degree: string;
  description: string;
  period: Period;
}

export interface ProjectView {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  githubUrl: string;
  liveUrl?: string;
  imageUrl?: string;
  featured: boolean;
  wip: boolean;
}

export interface SkillGroupView {
  category: SkillCategory;
  skills: string[];
}

/** The order skill groups are shown in, whatever the order in the data. */
const SKILL_CATEGORY_ORDER: SkillCategory[] = [
  "frontend",
  "backend",
  "state",
  "testing",
  "ecommerce",
  "devops",
];

export interface ResumeView {
  personalInfo: PersonalInfoView;
  resumeHref: string;
  education: EducationView[];
  projects: ProjectView[];
  skillGroups: SkillGroupView[];
}

const defaultData: ResumeData = {
  personalInfo,
  education,
  projects,
  resumePdfs,
  skills,
};

function toSkillGroups(skills: Skill[]): SkillGroupView[] {
  return SKILL_CATEGORY_ORDER.map((category) => ({
    category,
    skills: skills
      .filter((skill) => skill.category === category)
      .map((skill) => skill.name),
  })).filter((group) => group.skills.length > 0);
}

function toPeriod(start: string | number, end: string | number | null): Period {
  return {
    start: String(start),
    end: end === null ? null : String(end),
    ongoing: end === null,
  };
}

function toPersonalInfoView(
  info: PersonalInfo,
  locale: Locale,
): PersonalInfoView {
  return {
    name: info.name,
    title: info.title[locale],
    location: info.location,
    email: info.email,
    github: info.github,
    linkedin: info.linkedin,
    bio: info.bio[locale],
  };
}

function toEducationView(entry: Education, locale: Locale): EducationView {
  return {
    id: entry.id,
    institution: entry.institution[locale],
    degree: entry.degree[locale],
    description: entry.description[locale],
    period: toPeriod(entry.startYear, entry.endYear),
  };
}

function toProjectView(project: Project, locale: Locale): ProjectView {
  return {
    id: project.id,
    title: project.title,
    description: project.description[locale],
    technologies: project.technologies,
    githubUrl: project.githubUrl,
    liveUrl: project.liveUrl,
    imageUrl: project.imageUrl,
    featured: project.featured,
    wip: project.wip ?? false,
  };
}

export function getResume(
  locale: Locale,
  data: ResumeData = defaultData,
): ResumeView {
  return {
    personalInfo: toPersonalInfoView(data.personalInfo, locale),
    resumeHref: data.resumePdfs[locale],
    education: data.education.map((entry) => toEducationView(entry, locale)),
    projects: data.projects
      .filter((project) => !project.hidden)
      .map((project) => toProjectView(project, locale)),
    skillGroups: toSkillGroups(data.skills),
  };
}

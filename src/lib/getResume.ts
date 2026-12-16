import {
  education,
  experiences,
  personalInfo,
  projects,
  resumePdfs,
  skills,
  volunteers,
} from "@/data/resume";
import type {
  Address,
  Education,
  Experience,
  MatheusLocale,
  PersonalInfo,
  Project,
  Skill,
  SkillCategory,
  Volunteer,
} from "@/types";

export interface ResumeData {
  personalInfo: PersonalInfo;
  education: Education[];
  projects: Project[];
  resumePdfs: Record<MatheusLocale, string>;
  skills: Skill[];
  experiences: Experience[];
  volunteers: Volunteer[];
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
  address: Address;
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

export interface ExperienceView {
  id: string;
  company: string;
  role: string;
  summary: string;
  highlights: string[];
  technologies: string[];
  period: Period;
}

export interface VolunteerView {
  id: string;
  organization: string;
  role: string;
  description: string;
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
  experiences: ExperienceView[];
  volunteers: VolunteerView[];
}

const defaultData: ResumeData = {
  personalInfo,
  education,
  projects,
  resumePdfs,
  skills,
  experiences,
  volunteers,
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
  locale: MatheusLocale,
): PersonalInfoView {
  return {
    name: info.name,
    title: info.title[locale],
    location: info.location,
    address: info.address,
    email: info.email,
    github: info.github,
    linkedin: info.linkedin,
    bio: info.bio[locale],
  };
}

function toEducationView(entry: Education, locale: MatheusLocale): EducationView {
  return {
    id: entry.id,
    institution: entry.institution[locale],
    degree: entry.degree[locale],
    description: entry.description[locale],
    period: toPeriod(entry.startYear, entry.endYear),
  };
}

function toExperienceView(entry: Experience, locale: MatheusLocale): ExperienceView {
  return {
    id: entry.id,
    company: entry.company,
    role: entry.role[locale],
    summary: entry.summary[locale],
    highlights: entry.highlights.map((highlight) => highlight[locale]),
    technologies: entry.technologies,
    period: toPeriod(entry.startDate, entry.endDate),
  };
}

function toVolunteerView(entry: Volunteer, locale: MatheusLocale): VolunteerView {
  return {
    id: entry.id,
    organization: entry.organization[locale],
    role: entry.role[locale],
    description: entry.description[locale],
  };
}

function toProjectView(project: Project, locale: MatheusLocale): ProjectView {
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
  locale: MatheusLocale,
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
    experiences: data.experiences.map((entry) =>
      toExperienceView(entry, locale),
    ),
    volunteers: data.volunteers.map((entry) => toVolunteerView(entry, locale)),
  };
}

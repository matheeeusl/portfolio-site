import { projects, skills } from "@/data/resume";
import type { Locale, Project, Skill, SkillCategory } from "@/types";

export interface ResumeData {
  projects: Project[];
  skills: Skill[];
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

export interface ResumeView {
  projects: ProjectView[];
  skillGroups: SkillGroupView[];
}

const defaultData: ResumeData = { projects, skills };

function toSkillGroups(skills: Skill[]): SkillGroupView[] {
  return SKILL_CATEGORY_ORDER.map((category) => ({
    category,
    skills: skills
      .filter((skill) => skill.category === category)
      .map((skill) => skill.name),
  })).filter((group) => group.skills.length > 0);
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
    projects: data.projects
      .filter((project) => !project.hidden)
      .map((project) => toProjectView(project, locale)),
    skillGroups: toSkillGroups(data.skills),
  };
}

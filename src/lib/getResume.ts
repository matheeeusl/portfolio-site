import { projects } from "@/data/resume";
import type { Locale, Project } from "@/types";

export interface ResumeData {
  projects: Project[];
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

export interface ResumeView {
  projects: ProjectView[];
}

const defaultData: ResumeData = { projects };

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
  };
}

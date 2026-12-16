import { getSite } from "@/i18n/sites";
import { getResume } from "@/lib/getResume";

/** The sections an in-page link can jump to. */
export const sectionIds = ["hero", "about", "experience", "projects", "skills", "volunteer"] as const;
export type SectionId = (typeof sectionIds)[number];

/** The ways to reach the Owner: links, plus copying the email. */
export const contactChannels = ["github", "linkedin", "email", "email-copy"] as const;
export type ContactChannel = (typeof contactChannels)[number];

/** What a visitor can do with a project. */
export type ProjectAction = "repo" | "live" | "details";

/** The stable name of something a visitor can click (GLOSSARY.md: Click Target). */
export type ClickTarget =
  | `section:${SectionId}`
  | `project:${string}:${ProjectAction}`
  | `contact:${ContactChannel}`
  | "resume:download";

/** Every Click Target the site has. */
function knownTargets(): ClickTarget[] {
  return [
    ...sectionIds.map((id): ClickTarget => `section:${id}`),
    // Projects are the same in every locale; getResume leaves out hidden ones.
    ...getResume(getSite("matheus").defaultLocale).projects.flatMap((project): ClickTarget[] => [
      `project:${project.id}:repo`,
      ...(project.liveUrl ? [`project:${project.id}:live` as const] : []),
      `project:${project.id}:details`,
    ]),
    ...contactChannels.map((channel): ClickTarget => `contact:${channel}`),
    "resume:download",
  ];
}

/** The key as a Click Target when the site really has it, otherwise null. */
export function parseClickTarget(key: string): ClickTarget | null {
  return knownTargets().find((target) => target === key) ?? null;
}

/** Builds the `data-click-target` value for an element, so no key is typed by hand. */
export const clickTarget = {
  section: (id: SectionId): ClickTarget => `section:${id}`,
  project: (id: string, action: ProjectAction): ClickTarget => `project:${id}:${action}`,
  contact: (channel: ContactChannel): ClickTarget => `contact:${channel}`,
  resume: (): ClickTarget => "resume:download",
};

import type { Site } from "@/types";
import { getSite, sites } from "@/i18n/sites";
import { getResume } from "@/lib/getResume";

// The Owner's Site.

/** The sections an in-page link can jump to on the Owner's Site. */
export const sectionIds = ["hero", "about", "experience", "projects", "skills", "volunteer"] as const;
export type SectionId = (typeof sectionIds)[number];

/** The ways to reach the Owner: links, plus copying the email. */
export const contactChannels = ["github", "linkedin", "email", "email-copy"] as const;
export type ContactChannel = (typeof contactChannels)[number];

/** What a visitor can do with a project. */
export type ProjectAction = "repo" | "live" | "details";

/** A Click Target on the Owner's Site (GLOSSARY.md). */
export type MatheusClickTarget =
  | `section:${SectionId}`
  | `project:${string}:${ProjectAction}`
  | `contact:${ContactChannel}`
  | "resume:download"
  | "site:melissa";

// Melissa's Site.

/** The sections an in-page link can jump to on Melissa's Site. */
export const melissaSectionIds = ["about", "catalog", "education", "shelf", "collections", "contact"] as const;
export type MelissaSectionId = (typeof melissaSectionIds)[number];

/** The ways to reach Melissa: links, plus copying the email. */
export const melissaContactChannels = ["email", "email-copy", "linkedin", "instagram"] as const;
export type MelissaContactChannel = (typeof melissaContactChannels)[number];

/** Where her Site links to the Owner's: the sticky note and the Family line. */
export const melissaOtherSiteLinks = ["note", "family"] as const;
export type MelissaOtherSiteLink = (typeof melissaOtherSiteLinks)[number];

/** A Click Target on Melissa's Site (GLOSSARY.md). */
export type MelissaClickTarget =
  | `section:${MelissaSectionId}`
  | `contact:${MelissaContactChannel}`
  | `site:matheus:${MelissaOtherSiteLink}`;

/** The stable name of something a visitor can click, on either Site. */
export type ClickTarget = MatheusClickTarget | MelissaClickTarget;

/** Every Click Target a Site has. */
function knownTargets(site: Site): ClickTarget[] {
  if (site === "melissa") {
    return [
      ...melissaSectionIds.map((id): ClickTarget => `section:${id}`),
      ...melissaContactChannels.map((channel): ClickTarget => `contact:${channel}`),
      ...melissaOtherSiteLinks.map((place): ClickTarget => `site:matheus:${place}`),
    ];
  }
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
    "site:melissa",
  ];
}

/** The key as a Click Target when that Site really has it, otherwise null. */
export function parseClickTarget(site: Site, key: string): ClickTarget | null {
  return knownTargets(site).find((target) => target === key) ?? null;
}

/** Whether any Site has this Click Target (a check that needs no Visit). */
export function isAnyClickTarget(key: string): boolean {
  return sites.some((site) => parseClickTarget(site, key) !== null);
}


/** Builds the Owner's Site `data-click-target` values, so no key is typed by hand. */
export const clickTarget = {
  section: (id: SectionId): MatheusClickTarget => `section:${id}`,
  project: (id: string, action: ProjectAction): MatheusClickTarget => `project:${id}:${action}`,
  contact: (channel: ContactChannel): MatheusClickTarget => `contact:${channel}`,
  resume: (): MatheusClickTarget => "resume:download",
  otherSite: (): MatheusClickTarget => "site:melissa",
};

/** Builds Melissa's Site `data-click-target` values. */
export const melissaClickTarget = {
  section: (id: MelissaSectionId): MelissaClickTarget => `section:${id}`,
  contact: (channel: MelissaContactChannel): MelissaClickTarget => `contact:${channel}`,
  otherSite: (place: MelissaOtherSiteLink): MelissaClickTarget => `site:matheus:${place}`,
};

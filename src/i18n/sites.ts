import type { Site, SiteLocale } from "@/types";

// Kept free of other imports, so the proxy and client components can use it
// without pulling in resume data.

export interface SiteFacts<L extends string> {
  /** Where the Site lives on the domain, e.g. /matheus. */
  basePath: string;
  /** The person the Site is about. */
  name: string;
  /** The locales the Site is published in, in switcher order. */
  locales: readonly L[];
  /** Where `/` (for the Owner's Site) and the bare base path send visitors. */
  defaultLocale: L;
}

const siteFacts: { [S in Site]: SiteFacts<SiteLocale<S>> } = {
  matheus: {
    basePath: "/matheus",
    name: "Matheus Laureano",
    locales: ["en", "pt-BR"],
    defaultLocale: "pt-BR",
  },
  melissa: {
    basePath: "/melissa",
    name: "Melissa Laureano",
    locales: ["pt-BR", "en", "es"],
    defaultLocale: "pt-BR",
  },
};

export const sites: readonly Site[] = ["matheus", "melissa"];

/** The facts about a Site. */
export function getSite<S extends Site>(site: S): SiteFacts<SiteLocale<S>> {
  return siteFacts[site];
}

/** The path of a Site's home page in a locale, e.g. /matheus/en. */
export function sitePath<S extends Site>(site: S, locale: SiteLocale<S>): string {
  return `${siteFacts[site].basePath}/${locale}`;
}

/** Short paths that lead to a Site's canonical base path. */
const aliases = new Map<string, Site>([["mel", "melissa"]]);

/**
 * The Site a first path segment names, in any case: its base path segment
 * (`matheus`) or an alias (`mel`). Null when the segment names no Site.
 */
export function siteOfSegment(segment: string): { site: Site; alias: boolean } | null {
  const lower = segment.toLowerCase();
  const named = sites.find((site) => siteFacts[site].basePath === `/${lower}`);
  if (named) return { site: named, alias: false };

  const aliased = aliases.get(lower);
  return aliased ? { site: aliased, alias: true } : null;
}

/** The value as a Site when it names one exactly (e.g. read back from the database), else null. */
export function parseSite(value: string): Site | null {
  return sites.find((site) => site === value) ?? null;
}

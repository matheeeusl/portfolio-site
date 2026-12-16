import type { Locale } from "@/types";

/**
 * Where the Owner's Site lives on the domain. Kept free of other imports so
 * the proxy and client components can use it without pulling in resume data.
 */
export const ownerSitePath = "/matheus";

/** The path of the Owner's Site home page in a locale, e.g. /matheus/en. */
export function ownerLocalePath(locale: Locale): string {
  return `${ownerSitePath}/${locale}`;
}

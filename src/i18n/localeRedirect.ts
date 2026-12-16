import type { Site } from "@/types";
import { canonicalLocalePath } from "@/i18n/canonicalLocalePath";
import { getSite, siteOfSegment, sitePath } from "@/i18n/sites";

export interface LocaleRedirect {
  pathname: string;
  status: 307 | 308;
}

/**
 * Decides whether a request path needs a locale redirect:
 * - `/` goes to the Owner's Site default locale, and a Site without a locale
 *   (`/matheus`, `/melissa`, `/mel`, any case) to its own default locale.
 *   Temporary, so the defaults can change.
 * - old root locale paths, aliases and wrong-case paths go to their canonical
 *   path in one hop. Permanent, see canonicalLocalePath.
 * Returns null when the path needs no redirect.
 */
export function localeRedirect(pathname: string): LocaleRedirect | null {
  const root = siteRoot(pathname);
  if (root !== null) {
    return { pathname: sitePath(root, getSite(root).defaultLocale), status: 307 };
  }

  const canonical = canonicalLocalePath(pathname);
  if (canonical !== null) return { pathname: canonical, status: 308 };

  return null;
}

/** The Site whose home `pathname` is without a locale: `/`, `/melissa/`, `/mel`. */
function siteRoot(pathname: string): Site | null {
  if (pathname === "/") return "matheus";

  const [, first = "", ...rest] = pathname.split("/");
  const bare = rest.length === 0 || (rest.length === 1 && rest[0] === "");
  return bare ? (siteOfSegment(first)?.site ?? null) : null;
}

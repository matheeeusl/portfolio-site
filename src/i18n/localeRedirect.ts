import { defaultLocale } from "@/i18n/config";
import { canonicalLocalePath } from "@/i18n/canonicalLocalePath";
import { ownerLocalePath, ownerSitePath } from "@/lib/ownerSite";

export interface LocaleRedirect {
  pathname: string;
  status: 307 | 308;
}

/**
 * Decides whether a request path needs a locale redirect:
 * - `/` and the Owner's Site without a locale (`/matheus`, any case) go to its
 *   default locale (temporary, so the default can change);
 * - old root locale paths and wrong-case ones go to their canonical Owner's
 *   Site path in one hop (permanent, see canonicalLocalePath).
 * Returns null when the path needs no redirect.
 */
export function localeRedirect(pathname: string): LocaleRedirect | null {
  if (isSiteRoot(pathname)) {
    return { pathname: ownerLocalePath(defaultLocale), status: 307 };
  }

  const canonical = canonicalLocalePath(pathname);
  if (canonical !== null) return { pathname: canonical, status: 308 };

  return null;
}

function isSiteRoot(pathname: string): boolean {
  const lower = pathname.toLowerCase();
  return lower === "/" || lower === ownerSitePath || lower === `${ownerSitePath}/`;
}

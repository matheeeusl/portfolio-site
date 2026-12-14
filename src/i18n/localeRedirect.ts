import { defaultLocale } from "@/i18n/config";
import { canonicalLocalePath } from "@/i18n/canonicalLocalePath";

export interface LocaleRedirect {
  pathname: string;
  status: 307 | 308;
}

/**
 * Decides whether a request path needs a locale redirect:
 * - `/` goes to the default locale (temporary, so the default can change);
 * - a supported locale in the wrong case goes to its canonical spelling
 *   (permanent).
 * Returns null when the path needs no redirect.
 */
export function localeRedirect(pathname: string): LocaleRedirect | null {
  if (pathname === "/") return { pathname: `/${defaultLocale}`, status: 307 };

  const canonical = canonicalLocalePath(pathname);
  if (canonical !== null) return { pathname: canonical, status: 308 };

  return null;
}

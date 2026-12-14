import type { Locale } from "@/types";

export const defaultLocale: Locale = "pt-BR";
export const locales: Locale[] = ["en", "pt-BR"];

export const localeLabels: Record<Locale, string> = {
  en: "English",
  "pt-BR": "Português",
};

export type LocaleResolution =
  | { kind: "locale"; locale: Locale }
  | { kind: "redirect"; locale: Locale }
  | { kind: "not-found" };

/**
 * Turns a URL segment into a supported locale. An exact match is the locale;
 * a match ignoring case redirects to the canonical spelling; anything else is
 * not found. There is no language negotiation or fuzzy matching.
 */
export function resolveLocale(segment: string): LocaleResolution {
  const exact = locales.find((locale) => locale === segment);
  if (exact) return { kind: "locale", locale: exact };

  const lower = segment.toLowerCase();
  const caseInsensitive = locales.find(
    (locale) => locale.toLowerCase() === lower,
  );
  if (caseInsensitive) return { kind: "redirect", locale: caseInsensitive };

  return { kind: "not-found" };
}

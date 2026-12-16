import type { Locale, MatheusLocale, Site, SiteLocale } from "@/types";
import { getSite } from "@/i18n/sites";

export interface LocaleInfo {
  /** The language's name in that language, as shown in the switcher. */
  label: string;
  /** Path of the flag image under public/. */
  flag: string;
  /** Open Graph locale code, e.g. en_US. */
  ogLocale: string;
  /** The locale the language switcher goes to from this one. */
  switchTo: MatheusLocale;
}

const localeFacts: Record<MatheusLocale, Omit<LocaleInfo, "switchTo">> = {
  en: { label: "English", flag: "/flags/us.svg", ogLocale: "en_US" },
  "pt-BR": { label: "Português", flag: "/flags/br.svg", ogLocale: "pt_BR" },
};

/**
 * The facts about a locale of the Owner's Site, for its language switch. The
 * switch cycles through the Site's locales in order.
 */
export function getLocaleInfo(locale: MatheusLocale): LocaleInfo {
  const { locales } = getSite("matheus");
  const next = locales[(locales.indexOf(locale) + 1) % locales.length];
  return { ...localeFacts[locale], switchTo: next };
}

export type LocaleResolution<L extends Locale> =
  | { kind: "locale"; locale: L }
  | { kind: "redirect"; locale: L }
  | { kind: "not-found" };

/**
 * Turns a URL segment into one of a Site's locales. An exact match is the
 * locale; a match ignoring case redirects to the canonical spelling; anything
 * else, including another Site's locale, is not found. There is no language
 * negotiation or fuzzy matching.
 */
export function resolveLocale<S extends Site>(
  site: S,
  segment: string,
): LocaleResolution<SiteLocale<S>> {
  const { locales } = getSite(site);
  const exact = locales.find((locale) => locale === segment);
  if (exact) return { kind: "locale", locale: exact };

  const lower = segment.toLowerCase();
  const caseInsensitive = locales.find(
    (locale) => locale.toLowerCase() === lower,
  );
  if (caseInsensitive) return { kind: "redirect", locale: caseInsensitive };

  return { kind: "not-found" };
}

import type { MelissaLocale } from "@/types";
import { melissa } from "@/data/melissa";
import { getDictionary } from "@/i18n/getDictionary";
import { sitePath } from "@/i18n/sites";
import { ownerSitePath } from "@/components/melissa/ownerSitePath";
import { siteName, siteUrl } from "./site";

/** The absolute URL of Melissa's Site home page in a locale. */
export function melissaLocaleUrl(locale: MelissaLocale): string {
  return `${siteUrl}${sitePath("melissa", locale)}`;
}

const ogLocales: Record<MelissaLocale, string> = {
  "pt-BR": "pt_BR",
  en: "en_US",
  es: "es_ES",
};

/** The Open Graph locale code of one of her locales. */
export function melissaOgLocale(locale: MelissaLocale): string {
  return ogLocales[locale];
}

/** Her Site's name in link previews: the name she goes by, in every language. */
export const melissaSiteName = "Melissa Laureano";

/** The schema.org Person her home page describes, married to the Owner's Person. */
export function getMelissaPersonJsonLd(locale: MelissaLocale) {
  const { name, contact } = melissa;

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: `${name.first} ${name.last}`,
    jobTitle: getDictionary("melissa", locale).seo.jobTitle,
    url: melissaLocaleUrl(locale),
    email: contact.email,
    sameAs: [contact.linkedin.url, contact.instagram.url],
    spouse: {
      "@type": "Person",
      name: siteName,
      url: `${siteUrl}${ownerSitePath(locale)}`,
    },
  };
}

/** JSON for a script tag: `<` escaped, so no value can end the tag early. */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

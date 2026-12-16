import type { MatheusLocale } from "@/types";
import { getSite, sitePath } from "@/i18n/sites";
import { getResume } from "@/lib/getResume";

const fallbackSiteUrl = "https://mlaureano.com.br";

/**
 * The site's base URL from configuration: the production domain when the
 * value is missing or blank, otherwise the trimmed value without trailing
 * slashes (so `${siteUrl}/en` never becomes `//en`).
 */
export function resolveSiteUrl(value: string | undefined): string {
  const trimmed = value?.trim() ?? "";
  if (trimmed === "") return fallbackSiteUrl;
  return trimmed.replace(/\/+$/, "");
}

export const siteUrl = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

/** The absolute URL of the Owner's Site home page in a locale. */
export function localeUrl(locale: MatheusLocale): string {
  return `${siteUrl}${sitePath("matheus", locale)}`;
}

/** The site's name: the person's name, which is the same in every locale. */
export const siteName = getResume(getSite("matheus").defaultLocale).personalInfo.name;

/** The schema.org Person the home page describes, as JSON-LD. */
export function getPersonJsonLd(locale: MatheusLocale) {
  const { personalInfo } = getResume(locale);

  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: personalInfo.name,
    jobTitle: personalInfo.title,
    url: localeUrl(locale),
    email: personalInfo.email,
    sameAs: [personalInfo.github, personalInfo.linkedin],
    address: {
      "@type": "PostalAddress",
      addressLocality: personalInfo.address.locality,
      addressRegion: personalInfo.address.region,
      addressCountry: personalInfo.address.country,
    },
  };
}

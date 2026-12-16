import type { MetadataRoute } from "next";
import { getSite } from "@/i18n/sites";
import { localeUrl } from "@/lib/site";

// Only the Owner's Site: Melissa's stays out (noindex) until she approves it.
export default function sitemap(): MetadataRoute.Sitemap {
  const { locales, defaultLocale } = getSite("matheus");
  return locales.map((locale) => ({
    url: localeUrl(locale),
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: locale === defaultLocale ? 1 : 0.9,
    alternates: {
      languages: Object.fromEntries(locales.map((l) => [l, localeUrl(l)])),
    },
  }));
}

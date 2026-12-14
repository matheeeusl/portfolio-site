import type { MetadataRoute } from "next";
import { defaultLocale, locales } from "@/i18n/config";
import { localeUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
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

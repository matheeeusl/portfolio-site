import type { Locale } from "@/types";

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

/** The absolute URL of a locale's home page. */
export function localeUrl(locale: Locale): string {
  return `${siteUrl}/${locale}`;
}

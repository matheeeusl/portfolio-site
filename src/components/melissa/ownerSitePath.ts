import type { MelissaLocale } from "@/types";
import { getSite, sitePath } from "@/i18n/sites";

/** The Owner's Site in her page's language when he has it, else in his default. */
export function ownerSitePath(locale: MelissaLocale): string {
  const owner = getSite("matheus");
  const match = owner.locales.find((ownerLocale) => ownerLocale === locale);
  return sitePath("matheus", match ?? owner.defaultLocale);
}

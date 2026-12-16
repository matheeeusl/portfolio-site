import { resolveLocale } from "@/i18n/config";
import { siteOfSegment, sitePath } from "@/i18n/sites";

/**
 * Returns the canonical path for a Site locale path that isn't one:
 * - an old root path (`/en/x`, `/pt-br`) moves under the Owner's Site;
 * - an alias (`/mel/es`) moves to its Site's base path;
 * - a wrong-case Site or locale segment (`/Matheus/PT-br`) gets its canonical
 *   spelling.
 * All of it happens in one step, so `/pt-br` becomes `/matheus/pt-BR`
 * directly. The rest of the path is kept as is. Returns null when the path is
 * already canonical or its locale segment is not one of the Site's locales.
 */
export function canonicalLocalePath(pathname: string): string | null {
  const [, first = "", ...rest] = pathname.split("/");
  const named = siteOfSegment(first);
  const site = named?.site ?? "matheus";
  const [segment = "", ...tail] = named ? rest : [first, ...rest];

  const resolved = resolveLocale(site, segment);
  if (resolved.kind === "not-found") return null;

  const canonical = [sitePath(site, resolved.locale), ...tail].join("/");
  return canonical === pathname ? null : canonical;
}

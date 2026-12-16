import { resolveLocale } from "@/i18n/config";
import { ownerSitePath } from "@/lib/ownerSite";

const ownerSegment = ownerSitePath.slice(1);

/**
 * Returns the canonical Owner's Site path for a locale path that isn't one:
 * - an old root path (`/en/x`, `/pt-br`) moves under the Owner's Site;
 * - a wrong-case Site or locale segment (`/Matheus/PT-br`) gets its canonical
 *   spelling.
 * Both happen in one step, so `/pt-br` becomes `/matheus/pt-BR` directly. The
 * rest of the path is kept as is. Returns null when the path is already
 * canonical or its locale segment is not a supported locale.
 */
export function canonicalLocalePath(pathname: string): string | null {
  const [, first = "", ...rest] = pathname.split("/");
  const underOwnerSite = first.toLowerCase() === ownerSegment;
  const [segment = "", ...tail] = underOwnerSite ? rest : [first, ...rest];

  const resolved = resolveLocale(segment);
  if (resolved.kind === "not-found") return null;

  const canonical = ["", ownerSegment, resolved.locale, ...tail].join("/");
  return canonical === pathname ? null : canonical;
}

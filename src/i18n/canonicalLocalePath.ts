import { resolveLocale } from "@/i18n/config";

/**
 * Returns the path with its locale segment in the canonical spelling when the
 * first segment is a supported locale in the wrong case (`/pt-br/x` →
 * `/pt-BR/x`). Returns null when no redirect is needed: the locale is already
 * canonical, or the segment is not a supported locale at all.
 */
export function canonicalLocalePath(pathname: string): string | null {
  const [, segment = "", ...rest] = pathname.split("/");
  const resolved = resolveLocale(segment);
  if (resolved.kind !== "redirect") return null;

  return ["", resolved.locale, ...rest].join("/");
}

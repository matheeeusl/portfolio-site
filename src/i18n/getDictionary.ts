import type { MatheusLocale, MelissaLocale } from "@/types";
import matheusEn from "./matheus/en/common.json";
import matheusPtBR from "./matheus/pt-BR/common.json";
import melissaPtBR from "./melissa/pt-BR/common.json";
import melissaEn from "./melissa/en/common.json";
import melissaEs from "./melissa/es/common.json";

// Each Site has its own key shape: the pt-BR file is the reference, and the
// other locales of that Site must match it (getDictionary.test.ts checks).
export type MatheusDictionary = typeof matheusPtBR;
export type MelissaDictionary = typeof melissaPtBR;

const matheus: Record<MatheusLocale, MatheusDictionary> = {
  en: matheusEn,
  "pt-BR": matheusPtBR,
};

const melissa: Record<MelissaLocale, MelissaDictionary> = {
  "pt-BR": melissaPtBR,
  en: melissaEn,
  es: melissaEs,
};

/** A Site's text in one of its locales. */
export function getDictionary(site: "matheus", locale: MatheusLocale): MatheusDictionary;
export function getDictionary(site: "melissa", locale: MelissaLocale): MelissaDictionary;
export function getDictionary(
  site: "matheus" | "melissa",
  locale: MatheusLocale | MelissaLocale,
): MatheusDictionary | MelissaDictionary {
  if (site === "matheus") return matheus[locale as MatheusLocale];
  return melissa[locale as MelissaLocale];
}

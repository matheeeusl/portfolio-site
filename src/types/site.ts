/** A Site: one person's resume site on the shared domain (see GLOSSARY.md). */
export type Site = "matheus" | "melissa";

export type MatheusLocale = "en" | "pt-BR";
export type MelissaLocale = "pt-BR" | "en" | "es";

/** Any locale of any Site. */
export type Locale = MatheusLocale | MelissaLocale;

/** The locales a given Site is published in. */
export type SiteLocale<S extends Site> = {
  matheus: MatheusLocale;
  melissa: MelissaLocale;
}[S];

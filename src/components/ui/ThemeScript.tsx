import { themeScript } from "@/lib/theme";

/**
 * Sets the saved or OS theme before the first paint, so there's no flash of
 * the wrong one. Goes in every root layout's <head>, whose <html> needs
 * suppressHydrationWarning: the script changes its class before React runs.
 */
export const ThemeScript = () => (
  <script dangerouslySetInnerHTML={{ __html: themeScript }} />
);

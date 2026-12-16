"use client";

import { useLayoutEffect } from "react";
import { restoreTheme, themeScript } from "@/lib/theme";

/**
 * Sets the saved or OS theme before the first paint, so there's no flash of
 * the wrong one. Goes in every root layout's <head>, whose <html> needs
 * suppressHydrationWarning: the script changes its class before React runs.
 *
 * The inline script runs on full page loads only. When a client navigation
 * remounts the root layout (switching language), React clears the class on
 * <html>, so this puts the theme back before paint.
 */
export const ThemeScript = () => {
  useLayoutEffect(() => {
    restoreTheme();
  }, []);

  return (
    <script
      // React does not run scripts it renders in the browser, and warns about
      // them: on the client the script is inert text/plain.
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: themeScript }}
    />
  );
};

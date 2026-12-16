export type Theme = "light" | "dark";

/**
 * Where the visitor's light/dark choice is kept, in localStorage. Both Sites
 * share the key, so the choice follows the visitor from one to the other. It
 * never leaves the browser.
 */
export const themeStorageKey = "theme";

/**
 * Runs inline in each root layout's <head>, before the first paint: sets the
 * `dark` class from the saved choice, or from the OS preference when there is
 * none (or storage is blocked). Plain ES5, as it runs unbundled.
 */
export const themeScript = `(function () {
  var saved = null;
  try { saved = localStorage.getItem(${JSON.stringify(themeStorageKey)}); } catch (e) {}
  var dark = saved === "dark" ||
    (saved !== "light" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
})();`;

const listeners = new Set<() => void>();

/** The theme the page shows now, as the pre-paint script or a toggle set it. */
export function currentTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

/** Calls `listener` whenever saveTheme changes the theme. Returns the unsubscribe. */
export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Applies the visitor's choice and saves it for later visits to either Site. */
export function saveTheme(theme: Theme): void {
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem(themeStorageKey, theme);
  } catch {
    // Storage blocked: the choice still applies to this page.
  }
  listeners.forEach((listener) => listener());
}

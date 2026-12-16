import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  restoreTheme,
  saveTheme,
  subscribeTheme,
  themeScript,
  themeStorageKey,
} from "./theme";

function prefersDark(matches: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: query === "(prefers-color-scheme: dark)" ? matches : false,
    media: query,
  }));
}

function runThemeScript() {
  new Function(themeScript)();
}

const html = document.documentElement;

describe("theme", () => {
  beforeEach(() => {
    localStorage.clear();
    html.classList.remove("dark");
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("keeps the choice under one key that both Sites read", () => {
    expect(themeStorageKey).toBe("theme");
  });

  describe("saveTheme", () => {
    it("saves the choice and applies it to the page", () => {
      saveTheme("dark");

      expect(localStorage.getItem(themeStorageKey)).toBe("dark");
      expect(html.classList.contains("dark")).toBe(true);

      saveTheme("light");

      expect(localStorage.getItem(themeStorageKey)).toBe("light");
      expect(html.classList.contains("dark")).toBe(false);
    });
  });

  describe("the pre-paint script", () => {
    it.each([
      ["dark", false, true],
      ["light", true, false],
    ] as const)("applies the saved %s choice", (saved, osDark, dark) => {
      prefersDark(osDark);
      localStorage.setItem(themeStorageKey, saved);

      runThemeScript();

      expect(html.classList.contains("dark")).toBe(dark);
    });

    it("ignores a saved value that is not a theme", () => {
      prefersDark(true);
      localStorage.setItem(themeStorageKey, "sepia");

      runThemeScript();

      expect(html.classList.contains("dark")).toBe(true);
    });

    it.each([true, false])(
      "follows the OS (dark: %s) with no saved choice",
      (osDark) => {
        prefersDark(osDark);

        runThemeScript();

        expect(html.classList.contains("dark")).toBe(osDark);
      },
    );

    it("follows the OS when storage is unavailable", () => {
      prefersDark(true);
      vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
        throw new Error("blocked");
      });

      expect(runThemeScript).not.toThrow();
      expect(html.classList.contains("dark")).toBe(true);
    });
  });

  describe("restoreTheme", () => {
    // React clears <html>'s class when a root layout remounts (a language
    // switch, say), and the pre-paint script does not run again.
    it.each([
      ["dark", false],
      ["light", true],
      [null, true],
      [null, false],
      ["purple", true],
    ] as const)(
      "agrees with the pre-paint script (saved %s, OS dark %s)",
      (saved, osDark) => {
        prefersDark(osDark);
        if (saved) localStorage.setItem(themeStorageKey, saved);

        runThemeScript();
        const fromScript = html.classList.contains("dark");
        html.classList.remove("dark");
        restoreTheme();

        expect(html.classList.contains("dark")).toBe(fromScript);
      },
    );

    it("puts back a dark theme React cleared", () => {
      prefersDark(false);
      saveTheme("dark");
      html.removeAttribute("class");

      restoreTheme();

      expect(html.classList.contains("dark")).toBe(true);
    });

    it("tells theme subscribers, so toggles show the right label", () => {
      prefersDark(false);
      localStorage.setItem(themeStorageKey, "dark");
      const listener = vi.fn();
      const unsubscribe = subscribeTheme(listener);

      restoreTheme();
      unsubscribe();

      expect(listener).toHaveBeenCalled();
    });
  });
});

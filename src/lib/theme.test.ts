import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { saveTheme, themeScript, themeStorageKey } from "./theme";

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

    it.each([true, false])("follows the OS (dark: %s) with no saved choice", (osDark) => {
      prefersDark(osDark);

      runThemeScript();

      expect(html.classList.contains("dark")).toBe(osDark);
    });

    it("follows the OS when storage is unavailable", () => {
      prefersDark(true);
      vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
        throw new Error("blocked");
      });

      expect(runThemeScript).not.toThrow();
      expect(html.classList.contains("dark")).toBe(true);
    });
  });
});

import { render } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { themeScript, themeStorageKey } from "@/lib/theme";
import { ThemeScript } from "./ThemeScript";

describe("ThemeScript", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute("class");
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
    }));
  });

  it("inlines the pre-paint theme script", () => {
    const { container } = render(<ThemeScript />);

    expect(container.querySelector("script")?.innerHTML).toBe(themeScript);
  });

  it("puts the saved theme back when it mounts, as after a language switch", () => {
    // A client navigation to another locale remounts the root layout: React
    // clears the class on <html> and the inline script does not run again.
    localStorage.setItem(themeStorageKey, "dark");

    render(<ThemeScript />);

    expect(document.documentElement).toHaveClass("dark");
  });
});

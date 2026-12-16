import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { themeScript, themeStorageKey } from "@/lib/theme";
import { ThemeToggle } from "./ThemeToggle";

function renderThemeToggle() {
  return render(<ThemeToggle labelLight="Light mode" labelDark="Dark mode" />);
}

function prefersDark(matches: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches,
    media: query,
  }));
}

/** What a reload does before React runs: the root layout's inline script. */
function reload() {
  document.documentElement.classList.remove("dark");
  new Function(themeScript)();
}

describe("ThemeToggle", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("offers light mode when the page is dark", () => {
    document.documentElement.classList.add("dark");
    renderThemeToggle();

    expect(screen.getByRole("button", { name: "Light mode" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("offers dark mode when the page is light", () => {
    renderThemeToggle();

    expect(screen.getByRole("button", { name: "Dark mode" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("switches the page between dark and light", () => {
    document.documentElement.classList.add("dark");
    renderThemeToggle();

    fireEvent.click(screen.getByRole("button", { name: "Light mode" }));
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "Dark mode" }));
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("remembers the choice across a reload", () => {
    prefersDark(true);
    reload();
    const { unmount } = renderThemeToggle();

    fireEvent.click(screen.getByRole("button", { name: "Light mode" }));
    unmount();
    reload();
    renderThemeToggle();

    expect(localStorage.getItem(themeStorageKey)).toBe("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(screen.getByRole("button", { name: "Dark mode" })).toBeInTheDocument();
  });
});

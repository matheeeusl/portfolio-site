import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, beforeEach } from "vitest";
import { themeStorageKey } from "@/lib/theme";
import { ThemeToggle } from "./ThemeToggle";

function renderToggle() {
  return render(
    <ThemeToggle
      labelLight="Switch to light theme"
      labelDark="Switch to dark theme"
    />,
  );
}

describe("Melissa's ThemeToggle", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });

  it("offers the dark theme when the page is light", () => {
    renderToggle();

    expect(
      screen.getByRole("button", { name: "Switch to dark theme" }),
    ).toBeInTheDocument();
  });

  it("offers the light theme when the page is dark", () => {
    document.documentElement.classList.add("dark");
    renderToggle();

    expect(
      screen.getByRole("button", { name: "Switch to light theme" }),
    ).toBeInTheDocument();
  });

  it("switches the theme and saves it for both Sites", () => {
    renderToggle();

    fireEvent.click(
      screen.getByRole("button", { name: "Switch to dark theme" }),
    );
    expect(document.documentElement).toHaveClass("dark");
    expect(localStorage.getItem(themeStorageKey)).toBe("dark");

    fireEvent.click(
      screen.getByRole("button", { name: "Switch to light theme" }),
    );
    expect(document.documentElement).not.toHaveClass("dark");
    expect(localStorage.getItem(themeStorageKey)).toBe("light");
  });

  it("is a 44px target", () => {
    renderToggle();

    expect(screen.getByRole("button")).toHaveClass("size-11");
  });
});

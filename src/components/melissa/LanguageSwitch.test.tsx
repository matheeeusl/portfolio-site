import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { LanguageSwitch } from "./LanguageSwitch";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

describe("LanguageSwitch", () => {
  beforeEach(() => push.mockClear());

  it("is a labelled group with one button per locale, in PT · EN · ES order", () => {
    render(<LanguageSwitch locale="pt-BR" label="Idioma" />);

    const group = screen.getByRole("group", { name: "Idioma" });
    const buttons = Array.from(group.querySelectorAll("button")).map(
      (b) => b.textContent,
    );
    expect(buttons).toEqual(["PT", "EN", "ES"]);
  });

  it.each([
    ["pt-BR", "PT"],
    ["en", "EN"],
    ["es", "ES"],
  ] as const)("marks %s as the pressed language", (locale, code) => {
    render(<LanguageSwitch locale={locale} label="Language" />);

    for (const button of screen.getAllByRole("button")) {
      expect(button).toHaveAttribute(
        "aria-pressed",
        String(button.textContent === code),
      );
    }
  });

  it("names each language in its own tongue", () => {
    render(<LanguageSwitch locale="en" label="Language" />);

    expect(screen.getByRole("button", { name: "ES" })).toHaveAttribute(
      "title",
      "Español",
    );
    expect(screen.getByRole("button", { name: "PT" })).toHaveAttribute(
      "title",
      "Português",
    );
  });

  it("goes to her home page in the chosen language", () => {
    render(<LanguageSwitch locale="pt-BR" label="Idioma" />);

    fireEvent.click(screen.getByRole("button", { name: "ES" }));

    expect(push).toHaveBeenCalledWith("/melissa/es");
  });

  it("stays put when the current language is chosen", () => {
    render(<LanguageSwitch locale="en" label="Language" />);

    fireEvent.click(screen.getByRole("button", { name: "EN" }));

    expect(push).not.toHaveBeenCalled();
  });

  it("gives every button a target at least 44px wide", () => {
    render(<LanguageSwitch locale="en" label="Language" />);

    for (const button of screen.getAllByRole("button")) {
      expect(button).toHaveClass("min-w-11");
    }
  });
});

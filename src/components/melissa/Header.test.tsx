import { render, screen, within } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { Header } from "./Header";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

describe("Melissa's Header", () => {
  it("is the page banner, kept at the top while scrolling", () => {
    render(<Header locale="en" />);

    expect(screen.getByRole("banner")).toHaveClass("sticky", "top-0");
  });

  it("shows her call number as the logo, linking to the top", () => {
    render(<Header locale="en" />);

    expect(
      screen.getByRole("link", { name: "020.92 LAU · Laureano, M. V. L." }),
    ).toHaveAttribute("href", "#top");
  });

  it("offers the menu button on phones and tablets, and the full nav on desktop", () => {
    render(<Header locale="en" />);

    expect(
      screen.getByRole("button", { name: "Open menu" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Main" })).toHaveClass(
      "hidden",
      "lg:block",
    );
    expect(
      screen.getByRole("group", { name: "Language" }).parentElement,
    ).toHaveClass("hidden", "lg:flex");
  });

  it("links each section in order, with its Click Target", () => {
    render(<Header locale="en" />);

    const links = within(
      screen.getByRole("navigation", { name: "Main" }),
    ).getAllByRole("link");
    expect(
      links.map((link) => [
        link.textContent,
        link.getAttribute("href"),
        link.dataset.clickTarget,
      ]),
    ).toEqual([
      ["About", "#about", "section:about"],
      ["Catalog", "#catalog", "section:catalog"],
      ["Education", "#education", "section:education"],
      ["Shelf", "#shelf", "section:shelf"],
      ["Special Collections", "#collections", "section:collections"],
      ["Contact", "#contact", "section:contact"],
    ]);
  });

  it.each([
    [
      "pt-BR",
      "Principal",
      "Coleções Especiais",
      "Idioma",
      "Mudar para o tema escuro",
    ],
    [
      "es",
      "Principal",
      "Colecciones Especiales",
      "Idioma",
      "Cambiar al tema oscuro",
    ],
  ] as const)("speaks %s", (locale, navLabel, collections, language, theme) => {
    render(<Header locale={locale} />);

    const nav = screen.getByRole("navigation", { name: navLabel });
    expect(
      within(nav).getByRole("link", { name: collections }),
    ).toBeInTheDocument();
    expect(screen.getByRole("group", { name: language })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: theme })).toBeInTheDocument();
  });

  it("marks the page's language as pressed", () => {
    render(<Header locale="es" />);

    expect(screen.getByRole("button", { name: "ES" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});

import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { About } from "./About";

describe("Melissa's About section", () => {
  it("is the #about region, named by its title, on the surface band", () => {
    render(<About locale="en" />);

    const region = screen.getByRole("region", { name: "About" });
    expect(region).toHaveAttribute("id", "about");
    expect(region).toHaveClass("bg-mel-surface");
  });

  it.each([
    ["pt-BR", "001 · Resumo", "Sobre", /^Sou bibliotecária/],
    ["en", "001 · Abstract", "About", /^I’m a librarian/],
    ["es", "001 · Resumen", "Sobre mí", /^Soy bibliotecaria/],
  ] as const)(
    "opens with its catalog entry and her bio in %s",
    (locale, kicker, title, bio) => {
      render(<About locale={locale} />);

      expect(screen.getByText(kicker)).toBeInTheDocument();
      expect(
        screen.getByRole("heading", { level: 2, name: title }),
      ).toBeInTheDocument();
      expect(screen.getByText(bio)).toBeInTheDocument();
    },
  );

  it("tells her story in two paragraphs, in order", () => {
    render(<About locale="en" />);

    const region = screen.getByRole("region", { name: "About" });
    const bio = Array.from(region.querySelectorAll("p")).filter((p) =>
      /librarian|teacher/.test(p.textContent ?? ""),
    );
    expect(bio.map((p) => p.textContent?.slice(0, 12))).toEqual([
      "I’m a librar",
      "My teacher’s",
    ]);
  });

  it("shows no quote until she gives one", () => {
    render(<About locale="en" />);

    expect(screen.queryByText(/\[|\]/)).not.toBeInTheDocument();
    expect(screen.queryByRole("blockquote")).not.toBeInTheDocument();
  });
});

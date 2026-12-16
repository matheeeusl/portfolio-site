import { render, screen, within } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { CatalogEntry } from "@/data/melissa";
import { Catalog } from "./Catalog";

const data = vi.hoisted(() => ({ catalog: [] as CatalogEntry[] }));

vi.mock("@/data/melissa", () => ({
  get melissa() {
    return { catalog: data.catalog };
  },
}));

function roles() {
  return screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
}

describe("Melissa's Catalog section", () => {
  beforeEach(() => {
    data.catalog = [
      { id: "criativo", callNumber: "372", years: { start: 2021 } },
      { id: "masc", callNumber: "069" },
      { id: "catarinense", callNumber: "027.8", years: { start: 2026 } },
      {
        id: "balneario",
        callNumber: "027.4",
        years: { start: 2022, end: 2023 },
      },
    ];
  });

  it("is the #catalog region, named by its title", () => {
    render(<Catalog locale="en" />);

    expect(screen.getByRole("region", { name: "Catalog" })).toHaveAttribute(
      "id",
      "catalog",
    );
    expect(screen.getByText("002 · Holdings · Work")).toBeInTheDocument();
  });

  it("lists one index card per post, newest first, undated ones last", () => {
    render(<Catalog locale="en" />);

    expect(
      within(screen.getByRole("list")).getAllByRole("listitem"),
    ).toHaveLength(4);
    expect(roles()).toEqual([
      "Library assistant",
      "Librarian",
      "Student teacher",
      "[Role at the museum]",
    ]);
  });

  it("features the newest card with the terracotta band", () => {
    render(<Catalog locale="en" />);

    const [newest, ...rest] = screen.getAllByRole("article");
    expect(newest).toHaveClass("border-mel-accent");
    rest.forEach((card) => expect(card).toHaveClass("border-mel-soft-top"));
  });

  it.each([
    ["pt-BR", "[Ano]–[Ano]", "Museu"],
    ["en", "[Year]–[Year]", "Museum"],
    ["es", "[Año]–[Año]", "Museo"],
  ] as const)(
    "asks for unknown years with a placeholder in %s",
    (locale, placeholder, subject) => {
      render(<Catalog locale={locale} />);

      const card = screen.getByText(`069 LAU · ${subject}`).closest("article")!;
      expect(within(card).getByText(placeholder)).toBeInTheDocument();
    },
  );

  it("speaks the page's language", () => {
    render(<Catalog locale="pt-BR" />);

    expect(
      screen.getByRole("region", { name: "Catálogo" }),
    ).toBeInTheDocument();
    expect(roles()[0]).toBe("Auxiliar de biblioteca");
  });

  it("shows no list when there are no posts", () => {
    data.catalog = [];
    render(<Catalog locale="en" />);

    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});

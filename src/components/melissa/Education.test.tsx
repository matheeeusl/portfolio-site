import { render, screen, within } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { EducationEntry } from "@/data/melissa";
import { Education } from "./Education";

const data = vi.hoisted(() => ({ education: [] as EducationEntry[] }));

vi.mock("@/data/melissa", () => ({
  get melissa() {
    return { education: data.education };
  },
}));

describe("Melissa's Education section", () => {
  beforeEach(() => {
    data.education = [
      { id: "pedagogy", callNumber: "370.711", year: 2019 },
      { id: "libraryManagement", callNumber: "025.1" },
    ];
  });

  it("is the #education region on the surface band, named by its title", () => {
    render(<Education locale="en" />);

    const region = screen.getByRole("region", { name: "Education" });
    expect(region).toHaveAttribute("id", "education");
    expect(region).toHaveClass("bg-mel-surface");
    expect(screen.getByText("003 · Ex Libris · Education")).toBeInTheDocument();
  });

  it("shows one bookplate per degree, in the data's order", () => {
    render(<Education locale="en" />);

    expect(
      within(screen.getByRole("list")).getAllByRole("listitem"),
    ).toHaveLength(2);
    expect(
      screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent),
    ).toEqual(["Pedagogy", "Library Management"]);
    expect(screen.getByText("UDESC · 2019")).toBeInTheDocument();
  });

  it.each([
    ["pt-BR", "[Universidade] · [Ano]"],
    ["en", "[University] · [Year]"],
    ["es", "[Universidad] · [Año]"],
  ] as const)(
    "asks for unknown facts with placeholders in %s",
    (locale, line) => {
      render(<Education locale={locale} />);

      expect(screen.getByText(line)).toBeInTheDocument();
    },
  );

  it("shows no list when there are no degrees", () => {
    data.education = [];
    render(<Education locale="en" />);

    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});

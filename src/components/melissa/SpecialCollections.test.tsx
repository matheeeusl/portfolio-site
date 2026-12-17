import { render, screen, within } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { CollectionItem } from "@/data/melissa";
import { SpecialCollections } from "./SpecialCollections";
import { expectMotionSafe, paperTransition } from "@/test/melissaMotion";

const data = vi.hoisted(() => ({ collections: [] as CollectionItem[] }));

vi.mock("@/data/melissa", () => ({
  get melissa() {
    return { collections: data.collections };
  },
}));

describe("Melissa's Special Collections section", () => {
  beforeEach(() => {
    data.collections = [
      { id: "desserts", callNumber: "641.86" },
      { id: "clarinet", callNumber: "788.62" },
    ];
  });

  it("is the #collections region on the band, named by its title", () => {
    render(<SpecialCollections locale="en" />);

    const region = screen.getByRole("region", { name: "Special Collections" });
    expect(region).toHaveAttribute("id", "collections");
    expect(region).toHaveClass("bg-mel-band");
    expect(screen.getByText("005 · Beyond the Library")).toBeInTheDocument();
  });

  it("shows one polaroid per item, in the data's order", () => {
    render(<SpecialCollections locale="en" />);

    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(
      screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent),
    ).toEqual(["Desserts from my kitchen", "Clarinet in the orchestra"]);
    expect(within(items[1]).getByText("788.62 · Clarinet")).toBeInTheDocument();
  });

  it("shows every item: the collection has no cap", () => {
    data.collections = [
      { id: "clarinet", callNumber: "788.62" },
      { id: "church", callNumber: "268" },
      { id: "desserts", callNumber: "641.86" },
      { id: "chocolate", callNumber: "641.6374" },
    ];
    render(<SpecialCollections locale="en" />);

    expect(
      within(screen.getByRole("list")).getAllByRole("listitem"),
    ).toHaveLength(4);
  });

  it("tilts the polaroids, alternating sides", () => {
    render(<SpecialCollections locale="en" />);

    const [first, second] = screen.getAllByRole("figure");
    expect(first.className).toMatch(/-rotate-/);
    expect(second.className).toMatch(/(^|\s)rotate-/);
  });

  it.each([
    ["pt-BR", "[Orquestra] · desde [Ano]", "[Foto do clarinete]"],
    ["en", "[Orchestra] · since [Year]", "[Clarinet photo]"],
    ["es", "[Orquesta] · desde [Año]", "[Foto del clarinete]"],
  ] as const)(
    "asks for unknown facts and photos with placeholders in %s",
    (locale, line, slot) => {
      render(<SpecialCollections locale={locale} />);

      expect(screen.getByText(line)).toBeInTheDocument();
      expect(screen.getByText(slot)).toBeInTheDocument();
    },
  );

  it.each([
    [
      "pt-BR",
      "Há dois M. Laureanos nesta orquestra. Conheça o outro",
      "/matheus/pt-BR",
    ],
    [
      "en",
      "There are two M. Laureanos in this orchestra. Meet the other one",
      "/matheus/en",
    ],
    // The Owner's Site has no Spanish: his default locale.
    [
      "es",
      "Hay dos M. Laureanos en esta orquesta. Conoce al otro",
      "/matheus/pt-BR",
    ],
  ] as const)(
    "has a sticky note linking to the Owner's Site (%s)",
    (locale, name, href) => {
      render(<SpecialCollections locale={locale} />);

      const note = screen.getByRole("link", { name });
      expect(note).toHaveAttribute("href", href);
      expect(note).toHaveAttribute("data-click-target", "site:matheus:note");
      expect(note).toHaveClass("bg-mel-sticky");
    },
  );

  it("keeps the note but shows no list when the collection is empty", () => {
    data.collections = [];
    render(<SpecialCollections locale="en" />);

    expect(screen.queryByRole("list")).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Meet the other one/ }),
    ).toBeInTheDocument();
  });

  describe("motion", () => {
    const noteName =
      "There are two M. Laureanos in this orchestra. Meet the other one";

    it("straightens and lifts each polaroid on hover, only with motion allowed", () => {
      render(<SpecialCollections locale="en" />);

      for (const figure of screen.getAllByRole("figure")) {
        expect(figure).toHaveClass(
          "motion-safe:group-hover:rotate-0",
          "motion-safe:group-hover:-translate-y-2",
          ...paperTransition,
        );
        expectMotionSafe(figure);
        expect(figure.parentElement).toHaveClass("group");
      }
    });

    it("keeps the note's tilt without motion", () => {
      render(<SpecialCollections locale="en" />);

      expect(screen.getByRole("link", { name: noteName })).toHaveClass(
        "rotate-2",
      );
    });

    it("lifts and turns the note on hover and on keyboard focus", () => {
      render(<SpecialCollections locale="en" />);

      const note = screen.getByRole("link", { name: noteName });
      expect(note).toHaveClass(
        "motion-safe:group-hover:-translate-y-[5px]",
        "motion-safe:group-hover:rotate-[0.5deg]",
        "motion-safe:focus-visible:-translate-y-[5px]",
        "motion-safe:focus-visible:rotate-[0.5deg]",
        ...paperTransition,
      );
      expectMotionSafe(note);
      expect(note.parentElement).toHaveClass("group");
    });

    it("sways the note from its pinned top edge, pausing on hover and focus", () => {
      render(<SpecialCollections locale="en" />);

      const sway = screen.getByRole("link", { name: noteName })
        .parentElement as HTMLElement;
      expect(sway).toHaveClass(
        "origin-top",
        "motion-safe:animate-mel-sway-note",
        "motion-safe:hover:[animation-play-state:paused]",
        "motion-safe:focus-within:[animation-play-state:paused]",
      );
      expectMotionSafe(sway);
    });

    it("keeps the polaroids out of the tab order", () => {
      render(<SpecialCollections locale="en" />);

      for (const figure of screen.getAllByRole("figure")) {
        expect(figure).not.toHaveAttribute("tabindex");
      }
    });
  });
});

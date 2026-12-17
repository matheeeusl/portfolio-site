import { render, screen, within } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { SkillId } from "@/data/melissa";
import { Shelf } from "./Shelf";
import { expectMotionSafe, paperTransition } from "@/test/melissaMotion";

const data = vi.hoisted(() => ({ shelf: [] as SkillId[] }));

vi.mock("@/data/melissa", () => ({
  get melissa() {
    return { shelf: data.shelf };
  },
}));

function spines() {
  return within(screen.getByRole("list", { name: "Skills" })).getAllByRole(
    "listitem",
  );
}

describe("Melissa's Shelf section", () => {
  beforeEach(() => {
    data.shelf = ["storytelling", "pergamum", "cakeMaking"];
  });

  it("is the #shelf region, named by its title", () => {
    render(<Shelf locale="en" />);

    expect(screen.getByRole("region", { name: "Skills" })).toHaveAttribute(
      "id",
      "shelf",
    );
    expect(screen.getByText("004 · Reference shelf")).toBeInTheDocument();
  });

  it("shelves one spine per skill, in the data's order", () => {
    render(<Shelf locale="en" />);

    expect(spines().map((spine) => spine.textContent)).toEqual([
      "Storytelling",
      "Pergamum",
      "Cake making",
    ]);
  });

  it("features the first skill: the tallest spine, in the serif", () => {
    render(<Shelf locale="en" />);

    const [featured, next] = spines();
    expect(featured).toHaveAttribute("data-featured", "true");
    expect(featured.firstElementChild).toHaveClass("bg-mel-deep", "h-[264px]");
    expect(next).not.toHaveAttribute("data-featured");
  });

  it("gives neighbouring spines different looks", () => {
    render(<Shelf locale="en" />);

    const [a, b, c] = spines().map(
      (spine) => spine.firstElementChild?.className,
    );
    expect(new Set([a, b, c]).size).toBe(3);
  });

  it("keeps cycling looks when the shelf has more skills than looks", () => {
    data.shelf = Array.from({ length: 14 }, () => "pergamum" as const);
    render(<Shelf locale="en" />);

    expect(spines()).toHaveLength(14);
  });

  it("leans a decorative book at the end, hidden from assistive technology", () => {
    const { container } = render(<Shelf locale="en" />);

    expect(container.querySelector("[data-leaning-book]")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("never scrolls: below desktop the spines wrap, each row on its own board", () => {
    render(<Shelf locale="en" />);

    const list = screen.getByRole("list", { name: "Skills" });
    expect(list).toHaveClass("flex-wrap");
    expect(list).not.toHaveClass("overflow-x-auto");
    expect(list).not.toHaveAttribute("tabindex");
    spines().forEach((spine) =>
      expect(spine).toHaveClass("border-b-[14px]", "lg:border-b-0"),
    );
  });

  it.each([
    ["pt-BR", "Habilidades", "Contação de histórias"],
    ["es", "Habilidades", "Cuentacuentos"],
  ] as const)("speaks %s", (locale, title, storytelling) => {
    render(<Shelf locale={locale} />);

    expect(screen.getByRole("region", { name: title })).toBeInTheDocument();
    expect(screen.getByText(storytelling)).toBeInTheDocument();
  });

  it("shows no shelf when there are no skills", () => {
    data.shelf = [];
    render(<Shelf locale="en" />);

    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("slides each book up off the shelf on hover, only with motion allowed", () => {
    render(<Shelf locale="en" />);

    for (const spine of spines()) {
      const book = spine.firstElementChild as HTMLElement;
      expect(book).toHaveClass(
        "motion-safe:group-hover:-translate-y-2",
        ...paperTransition,
      );
      expectMotionSafe(book);
      expect(spine).toHaveClass("group");
      expect(book).not.toHaveAttribute("tabindex");
    }
  });

  it("leaves the leaning book still", () => {
    const { container } = render(<Shelf locale="en" />);

    const leaning = container.querySelector("[data-leaning-book] div");
    expect(leaning?.className).not.toMatch(/hover:|animate-|transition/);
  });
});

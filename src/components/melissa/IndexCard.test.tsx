import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { IndexCard } from "./IndexCard";
import { expectMotionSafe, paperTransition } from "@/test/melissaMotion";

const props = {
  callNumber: "027.8",
  subject: "School library",
  years: "2024–2025",
  role: "Head librarian",
  place: "Some School · Florianópolis, SC",
  text: "Ran the library.",
};

describe("IndexCard", () => {
  it("is an article named by the role", () => {
    render(<IndexCard {...props} />);

    expect(screen.getByRole("article")).toContainElement(
      screen.getByRole("heading", { level: 3, name: "Head librarian" }),
    );
  });

  it("carries the call number with the subject, the years, the place and the text", () => {
    render(<IndexCard {...props} />);

    expect(screen.getByText("027.8 LAU · School library")).toBeInTheDocument();
    expect(screen.getByText("2024–2025")).toBeInTheDocument();
    expect(
      screen.getByText("Some School · Florianópolis, SC"),
    ).toBeInTheDocument();
    expect(screen.getByText("Ran the library.")).toBeInTheDocument();
  });

  it("has a terracotta top band when featured, a soft one otherwise", () => {
    const { rerender } = render(<IndexCard {...props} featured />);
    expect(screen.getByRole("article")).toHaveClass("border-mel-accent");

    rerender(<IndexCard {...props} />);
    expect(screen.getByRole("article")).toHaveClass("border-mel-soft-top");
  });

  it("hides the punch hole from assistive technology", () => {
    const { container } = render(<IndexCard {...props} />);

    expect(container.querySelector("[data-punch-hole]")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("is pulled a little from the drawer on hover, only with motion allowed", () => {
    render(<IndexCard {...props} />);

    const card = screen.getByRole("article");
    expect(card).toHaveClass(
      "motion-safe:group-hover:-translate-y-1",
      "motion-safe:group-hover:-rotate-[0.4deg]",
      ...paperTransition,
    );
    expectMotionSafe(card);
    expect(card.parentElement).toHaveClass("group");
    expect(card).not.toHaveAttribute("tabindex");
  });
});

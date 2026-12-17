import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Bookplate } from "./Bookplate";
import { expectMotionSafe, paperTransition } from "@/test/melissaMotion";

const props = {
  exLibris: "EX LIBRIS",
  callNumber: "020.711",
  title: "Library Science",
  degree: "Bachelor’s",
  institution: "UDESC",
  year: "2020",
};

describe("Bookplate", () => {
  it("is an article named by the degree's field", () => {
    render(<Bookplate {...props} />);

    expect(screen.getByRole("article")).toContainElement(
      screen.getByRole("heading", { level: 3, name: "Library Science" }),
    );
  });

  it("reads like a bookplate: Ex Libris with the call number, the degree, the school and year", () => {
    render(<Bookplate {...props} />);

    expect(screen.getByText("EX LIBRIS · 020.711")).toBeInTheDocument();
    expect(screen.getByText("Bachelor’s")).toBeInTheDocument();
    expect(screen.getByText("UDESC · 2020")).toBeInTheDocument();
  });

  it("has the terracotta double rule", () => {
    render(<Bookplate {...props} />);

    expect(screen.getByRole("article")).toHaveClass("border-mel-accent");
  });

  it("lifts only a hair on hover, only with motion allowed", () => {
    render(<Bookplate {...props} />);

    const plate = screen.getByRole("article");
    expect(plate).toHaveClass(
      "motion-safe:group-hover:-translate-y-0.5",
      "motion-safe:group-hover:-rotate-[0.3deg]",
      ...paperTransition,
    );
    expectMotionSafe(plate);
    expect(plate.parentElement).toHaveClass("group");
    expect(plate).not.toHaveAttribute("tabindex");
  });
});

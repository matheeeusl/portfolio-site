import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { Footer } from "./Footer";

vi.mock("@/data/melissa", () => ({
  melissa: { authorityHeading: "Souza, Ana Maria Lima, 1990-" },
}));

describe("Melissa's footer", () => {
  it("signs the page with her authority heading and call number", () => {
    render(<Footer />);

    expect(screen.getByRole("contentinfo")).toHaveTextContent(
      "Souza, Ana Maria Lima, 1990- — 020.92",
    );
  });

  it("signs off with the year and her handle", () => {
    render(<Footer />);

    expect(screen.getByText("2026 · m.laureano")).toBeInTheDocument();
  });
});

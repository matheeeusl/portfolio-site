import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { SectionHeader } from "./SectionHeader";

describe("SectionHeader", () => {
  it("opens with the catalog kicker, then the title as a level-2 heading", () => {
    render(
      <SectionHeader id="about-title" kicker="001 · Abstract" title="About" />,
    );

    const heading = screen.getByRole("heading", { level: 2, name: "About" });
    expect(heading).toHaveAttribute("id", "about-title");
    expect(screen.getByText("001 · Abstract")).toHaveClass("font-mel-mono");
  });

  it("adds the intro when there is one", () => {
    render(
      <SectionHeader
        id="t"
        kicker="002 · Holdings · Work"
        title="Catalog"
        intro="Where I have worked."
      />,
    );

    expect(screen.getByText("Where I have worked.")).toBeInTheDocument();
  });

  it("leaves the intro out when there is none", () => {
    const { container } = render(
      <SectionHeader id="t" kicker="004 · Reference shelf" title="Shelf" />,
    );

    expect(container.querySelectorAll("p")).toHaveLength(1);
  });
});

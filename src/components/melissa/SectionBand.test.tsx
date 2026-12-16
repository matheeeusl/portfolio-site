import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { SectionBand } from "./SectionBand";

describe("SectionBand", () => {
  it("is a section labelled by its heading, with an id to link to", () => {
    render(
      <SectionBand id="about" labelledBy="about-title">
        <h2 id="about-title">About</h2>
      </SectionBand>,
    );

    const section = screen.getByRole("region", { name: "About" });
    expect(section).toHaveAttribute("id", "about");
  });

  it.each([
    ["bg", "bg-mel-bg"],
    ["surface", "bg-mel-surface"],
    ["band", "bg-mel-band"],
  ] as const)("paints the %s background", (tone, className) => {
    render(
      <SectionBand id="x" labelledBy="x-title" tone={tone}>
        <h2 id="x-title">X</h2>
      </SectionBand>,
    );

    expect(screen.getByRole("region", { name: "X" })).toHaveClass(className);
  });

  it("darkens the accent a hair on the band, for contrast", () => {
    render(
      <SectionBand id="x" labelledBy="x-title" tone="band">
        <h2 id="x-title">X</h2>
      </SectionBand>,
    );

    expect(screen.getByRole("region", { name: "X" })).toHaveClass(
      "mel-on-band",
    );
  });
});

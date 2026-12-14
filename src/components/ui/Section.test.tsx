import { render, screen, within } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Section } from "./Section";

describe("Section", () => {
  it("is a region named by its title", () => {
    render(
      <Section id="skills" title="Skills">
        content
      </Section>,
    );

    expect(screen.getByRole("region", { name: "Skills" })).toBeInTheDocument();
  });

  it("shows the title as a level-2 heading", () => {
    render(
      <Section id="skills" title="Skills">
        content
      </Section>,
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "Skills" }),
    ).toBeInTheDocument();
  });

  it("carries the given id, so in-page links can reach it", () => {
    render(
      <Section id="experience" title="Experience">
        content
      </Section>,
    );

    expect(screen.getByRole("region", { name: "Experience" })).toHaveAttribute(
      "id",
      "experience",
    );
  });

  it("renders its children inside the region", () => {
    render(
      <Section id="about" title="About me">
        <p>Section body</p>
      </Section>,
    );

    const region = screen.getByRole("region", { name: "About me" });
    expect(within(region).getByText("Section body")).toBeInTheDocument();
  });

  it("keeps each section's heading unique when several are on the page", () => {
    render(
      <>
        <Section id="about" title="About me">
          one
        </Section>
        <Section id="skills" title="Skills">
          two
        </Section>
      </>,
    );

    expect(screen.getByRole("region", { name: "About me" })).toHaveTextContent(
      "one",
    );
    expect(screen.getByRole("region", { name: "Skills" })).toHaveTextContent(
      "two",
    );
  });

  it("shows the subtitle inside the region when one is given", () => {
    render(
      <Section id="volunteer" title="Beyond the Code" subtitle="Giving back">
        content
      </Section>,
    );

    const region = screen.getByRole("region", { name: "Beyond the Code" });
    expect(within(region).getByText("Giving back")).toBeInTheDocument();
  });

  it("shows no subtitle paragraph when none is given", () => {
    render(
      <Section id="skills" title="Skills">
        <span>content</span>
      </Section>,
    );

    const region = screen.getByRole("region", { name: "Skills" });
    expect(region.querySelector("p")).toBeNull();
  });
});

import { render, screen, within } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import type { ExperienceView } from "@/lib/getResume";
import { ExperienceItem } from "./ExperienceItem";

const ended: ExperienceView = {
  id: "exp-test",
  company: "Acme Corp",
  role: "Senior Engineer",
  summary: "Built things.",
  highlights: ["Shipped feature A.", "Improved metric B."],
  technologies: ["React", "TypeScript"],
  period: { start: "2020-01", end: "2022-12", ongoing: false },
};

const ongoing: ExperienceView = {
  ...ended,
  id: "exp-current",
  period: { start: "2025-12", end: null, ongoing: true },
};

function renderItem(experience: ExperienceView) {
  render(
    <ol>
      <ExperienceItem
        experience={experience}
        index={0}
        presentLabel="Present"
      />
    </ol>,
  );
  return screen.getByTestId(`experience-${experience.id}`);
}

describe("ExperienceItem", () => {
  it("renders the company, role and summary", () => {
    const item = renderItem(ended);
    expect(within(item).getByText("Acme Corp")).toBeInTheDocument();
    expect(within(item).getByText("Senior Engineer")).toBeInTheDocument();
    expect(within(item).getByText("Built things.")).toBeInTheDocument();
  });

  it("renders every highlight", () => {
    const item = renderItem(ended);
    expect(within(item).getByText("Shipped feature A.")).toBeInTheDocument();
    expect(within(item).getByText("Improved metric B.")).toBeInTheDocument();
  });

  it("renders every technology", () => {
    const item = renderItem(ended);
    expect(within(item).getByText("React")).toBeInTheDocument();
    expect(within(item).getByText("TypeScript")).toBeInTheDocument();
  });

  it("renders the start and end for an ended period", () => {
    const item = renderItem(ended);
    expect(within(item).getByText("2020-01 – 2022-12")).toBeInTheDocument();
  });

  it("renders the present label for an ongoing period", () => {
    const item = renderItem(ongoing);
    expect(within(item).getByText("2025-12 – Present")).toBeInTheDocument();
  });
});

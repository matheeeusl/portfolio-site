import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import type { EducationView } from "@/lib/getResume";
import { EducationItem } from "./EducationItem";

const entry: EducationView = {
  id: "edu-test",
  institution: "Test University",
  degree: "Bachelor of Testing",
  description: "Focused on testing.",
  period: { start: "2018", end: "2022", ongoing: false },
};

describe("EducationItem", () => {
  it("renders the institution name", () => {
    render(<EducationItem entry={entry} index={0} presentLabel="Present" />);
    expect(screen.getByText("Test University")).toBeInTheDocument();
  });

  it("renders the degree", () => {
    render(<EducationItem entry={entry} index={0} presentLabel="Present" />);
    expect(screen.getByText("Bachelor of Testing")).toBeInTheDocument();
  });

  it("renders the description", () => {
    render(<EducationItem entry={entry} index={0} presentLabel="Present" />);
    expect(screen.getByText("Focused on testing.")).toBeInTheDocument();
  });

  it("renders the start and end years for an ended period", () => {
    render(<EducationItem entry={entry} index={0} presentLabel="Present" />);
    expect(screen.getByText("2018 – 2022")).toBeInTheDocument();
  });

  it("renders the present label for an ongoing period", () => {
    const ongoing: EducationView = {
      ...entry,
      period: { start: "2026", end: null, ongoing: true },
    };
    render(<EducationItem entry={ongoing} index={0} presentLabel="Present" />);
    expect(screen.getByText("2026 – Present")).toBeInTheDocument();
  });
});

import { render, screen, within } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { VisitList } from "./VisitList";

const at = (iso: string) => new Date(iso);

describe("VisitList", () => {
  it("shows each Visit's Source, Device Class, start and timeline in order", () => {
    render(
      <VisitList
        visits={[
          {
            id: "v1",
            source: "linkedin",
            deviceClass: "mobile",
            startedAt: at("2026-12-14T12:00:00Z"),
            events: [
              { kind: "page-view", locale: "en", at: at("2026-12-14T12:00:00Z") },
              { kind: "click", target: "project:shop:repo", at: at("2026-12-14T12:00:42Z") },
              { kind: "click", target: "contact:email-copy", at: at("2026-12-14T12:03:05Z") },
            ],
          },
        ]}
      />,
    );

    const visit = screen.getByRole("article");
    expect(within(visit).getByRole("heading", { name: "2026-12-14 12:00 UTC · linkedin · mobile" })).toBeInTheDocument();
    expect(within(visit).getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "+0:00Viewed en",
      "+0:42Clicked project:shop:repo",
      "+3:05Clicked contact:email-copy",
    ]);
  });

  it("counts minutes past an hour without rolling over", () => {
    render(
      <VisitList
        visits={[
          {
            id: "v1",
            source: "direct",
            deviceClass: "desktop",
            startedAt: at("2026-12-14T12:00:00Z"),
            events: [{ kind: "click", target: "section:about", at: at("2026-12-14T13:30:07Z") }],
          },
        ]}
      />,
    );

    expect(screen.getByRole("listitem")).toHaveTextContent("+90:07Clicked section:about");
  });

  it("says so when there are no Visits", () => {
    render(<VisitList visits={[]} />);

    expect(screen.getByText("No Visits in this range.")).toBeInTheDocument();
  });
});

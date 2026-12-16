import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { SmallPrint } from "./SmallPrint";

describe("SmallPrint", () => {
  it("gives locales, Device Classes and Bot Views in one line, counts first", () => {
    render(
      <SmallPrint
        locales={[
          { key: "pt-BR", count: 41 },
          { key: "en", count: 25 },
        ]}
        deviceClasses={[
          { key: "desktop", count: 3 },
          { key: "mobile", count: 1 },
        ]}
        botViews={14}
      />,
    );

    expect(screen.getByTestId("small-print")).toHaveTextContent(
      "Page Views: pt-BR 41 (62%) · en 25 (38%) | Visits: desktop 3 (75%) · mobile 1 (25%) | 14 Bot Views on the whole domain (both Sites), not counted",
    );
  });

  it("gives only the Bot Views when the range had no Visits", () => {
    render(<SmallPrint locales={[]} deviceClasses={[]} botViews={2} />);

    expect(screen.getByTestId("small-print")).toHaveTextContent(/^2 Bot Views on the whole domain \(both Sites\), not counted$/);
  });
});

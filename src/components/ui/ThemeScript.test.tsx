import { render } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { themeScript } from "@/lib/theme";
import { ThemeScript } from "./ThemeScript";

describe("ThemeScript", () => {
  it("inlines the pre-paint theme script", () => {
    const { container } = render(<ThemeScript />);

    expect(container.querySelector("script")?.innerHTML).toBe(themeScript);
  });
});

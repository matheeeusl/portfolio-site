import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { ButtonLink } from "./ButtonLink";

describe("ButtonLink", () => {
  it("is a link to a section", () => {
    render(<ButtonLink href="#catalog">Browse the catalog</ButtonLink>);

    expect(
      screen.getByRole("link", { name: "Browse the catalog" }),
    ).toHaveAttribute("href", "#catalog");
  });

  it("is filled when primary, outlined when secondary", () => {
    render(
      <>
        <ButtonLink href="#catalog">Primary</ButtonLink>
        <ButtonLink href="#contact" variant="secondary">
          Secondary
        </ButtonLink>
      </>,
    );

    expect(screen.getByRole("link", { name: "Primary" })).toHaveClass(
      "bg-mel-btn",
    );
    expect(screen.getByRole("link", { name: "Secondary" })).toHaveClass(
      "border-mel-dash",
    );
  });

  it("carries its Click Target", () => {
    render(
      <ButtonLink href="#contact" clickTarget="section:contact">
        Contact
      </ButtonLink>,
    );

    expect(screen.getByRole("link", { name: "Contact" })).toHaveAttribute(
      "data-click-target",
      "section:contact",
    );
  });

  it("is at least 48px tall", () => {
    render(<ButtonLink href="#x">Go</ButtonLink>);

    expect(screen.getByRole("link", { name: "Go" })).toHaveClass("min-h-12");
  });
});

import { render, screen, fireEvent, within } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { MobileMenu } from "./MobileMenu";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

const links = [
  { href: "#about", label: "About", clickTarget: "section:about" as const },
  {
    href: "#contact",
    label: "Contact",
    clickTarget: "section:contact" as const,
  },
];

function renderMenu() {
  return render(
    <>
      <MobileMenu
        locale="en"
        links={links}
        labels={{
          open: "Open menu",
          close: "Close menu",
          nav: "Main",
          language: "Language",
        }}
      />
      <p>Outside</p>
    </>,
  );
}

function open() {
  fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
}

describe("Melissa's MobileMenu", () => {
  it("starts closed, with only the menu button", () => {
    renderMenu();

    expect(screen.getByRole("button", { name: "Open menu" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("opens to her section links, with their Click Targets", () => {
    renderMenu();
    open();

    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute(
      "aria-controls",
      nav.id,
    );
    expect(
      within(nav)
        .getAllByRole("link")
        .map((link) => [
          link.textContent,
          link.getAttribute("href"),
          link.dataset.clickTarget,
        ]),
    ).toEqual([
      ["About", "#about", "section:about"],
      ["Contact", "#contact", "section:contact"],
    ]);
  });

  it("holds the PT · EN · ES switch", () => {
    renderMenu();
    open();

    expect(screen.getByRole("group", { name: "Language" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "EN" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("closes when a link is chosen", () => {
    renderMenu();
    open();

    fireEvent.click(screen.getByRole("link", { name: "Contact" }));

    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("closes on Escape and gives focus back to the menu button", () => {
    renderMenu();
    open();

    fireEvent.keyDown(document, { key: "Escape" });

    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open menu" })).toHaveFocus();
  });

  it("closes on a tap outside, but not on a tap inside", () => {
    renderMenu();
    open();

    fireEvent.pointerDown(screen.getByRole("navigation"));
    expect(screen.getByRole("navigation")).toBeInTheDocument();

    fireEvent.pointerDown(screen.getByText("Outside"));
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("is a 44px button, hidden on desktop", () => {
    renderMenu();

    const button = screen.getByRole("button", { name: "Open menu" });
    expect(button).toHaveClass("size-11");
    expect(button.parentElement).toHaveClass("lg:hidden");
  });
});

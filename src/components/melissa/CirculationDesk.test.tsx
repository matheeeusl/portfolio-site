import { render, screen, within } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { MelissaContact, MelissaStatus } from "@/data/melissa";
import { CirculationDesk } from "./CirculationDesk";

const data = vi.hoisted(() => ({
  status: { kind: "available" } as MelissaStatus,
  contact: {
    email: "ana@example.com",
    linkedin: {
      url: "https://www.linkedin.com/in/ana-souza/",
      handle: "ana-souza",
    },
    instagram: {
      url: "https://www.instagram.com/anasouza/",
      handle: "@anasouza",
    },
  } as MelissaContact,
}));

vi.mock("@/data/melissa", () => ({
  get melissa() {
    return { status: data.status, contact: data.contact };
  },
}));

/** The value next to a term of the slip. */
function valueOf(term: string) {
  const dt = screen.getByText(term, { selector: "dt" });
  return dt.nextElementSibling as HTMLElement;
}

describe("Melissa's Circulation desk", () => {
  beforeEach(() => {
    data.status = { kind: "available" };
  });

  it("is the #contact region, named by its title", () => {
    render(<CirculationDesk locale="en" />);

    const region = screen.getByRole("region", { name: "Borrow my expertise" });
    expect(region).toHaveAttribute("id", "contact");
    expect(screen.getByText("006 · Circulation desk")).toBeInTheDocument();
  });

  it("titles the slip with her call number", () => {
    render(<CirculationDesk locale="en" />);

    expect(screen.getByText("DATE DUE SLIP · 020.92 LAU")).toBeInTheDocument();
  });

  it("links her email, LinkedIn and Instagram, each a tracked contact", () => {
    render(<CirculationDesk locale="en" />);

    const email = within(valueOf("Email")).getByRole("link", {
      name: "ana@example.com",
    });
    expect(email).toHaveAttribute("href", "mailto:ana@example.com");
    expect(email).toHaveAttribute("data-click-target", "contact:email");

    const linkedin = within(valueOf("LinkedIn")).getByRole("link", {
      name: "ana-souza",
    });
    expect(linkedin).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/ana-souza/",
    );
    expect(linkedin).toHaveAttribute("data-click-target", "contact:linkedin");
    expect(linkedin).toHaveAttribute("target", "_blank");
    expect(linkedin).toHaveAttribute("rel", "noopener noreferrer");

    const instagram = within(valueOf("Instagram")).getByRole("link", {
      name: "@anasouza",
    });
    expect(instagram).toHaveAttribute(
      "href",
      "https://www.instagram.com/anasouza/",
    );
    expect(instagram).toHaveAttribute("data-click-target", "contact:instagram");
  });

  it("offers to copy the email with a button at the end of its line", () => {
    render(<CirculationDesk locale="pt-BR" />);

    const value = valueOf("E-mail");
    const button = within(value).getByRole("button", { name: "Copiar e-mail" });
    expect(button).toHaveAttribute("data-click-target", "contact:email-copy");
    expect(value).toHaveClass("justify-between");
    expect(within(value).getByRole("link")).toHaveAttribute(
      "href",
      "mailto:ana@example.com",
    );
  });

  it.each([
    ["en", { kind: "available" }, "AVAILABLE"],
    ["en", { kind: "checkedOut", place: "City Library" }, "CHECKED OUT"],
    ["en", { kind: "onHold", returnMonth: "2027-03" }, "ON HOLD"],
    ["pt-BR", { kind: "available" }, "DISPONÍVEL"],
    ["pt-BR", { kind: "checkedOut" }, "TRABALHANDO"],
    ["pt-BR", { kind: "onHold" }, "EM CASA"],
    ["es", { kind: "available" }, "DISPONIBLE"],
    ["es", { kind: "checkedOut" }, "TRABAJANDO"],
    ["es", { kind: "onHold" }, "EN CASA"],
  ] as const)(
    "stamps the slip with her status (%s, %o)",
    (locale, status, stamp) => {
      data.status = status;
      const { container } = render(<CirculationDesk locale={locale} />);

      const mark = container.querySelector("[data-stamp]");
      expect(mark).toHaveTextContent(stamp);
      // The hero says the status in words; the stamp is the picture of it.
      expect(mark).toHaveAttribute("aria-hidden", "true");
    },
  );
});

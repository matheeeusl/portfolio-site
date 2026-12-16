import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import type { MatheusLocale } from "@/types";
import type { PersonalInfoView } from "@/lib/getResume";
import { Footer } from "./Footer";

const { mockPersonalInfo } = vi.hoisted(() => {
  const mockPersonalInfo = (locale: "en" | "pt-BR"): PersonalInfoView => ({
    name: "Mock Person",
    title: locale === "pt-BR" ? "Engenheiro de Testes" : "Test Engineer",
    location: "Mock City",
    address: { locality: "Mock City", region: "MC", country: "XX" },
    email: "mock@example.com",
    github: "https://github.com/mock-person",
    linkedin: "https://linkedin.com/in/mock-person",
    bio: "Mock bio",
  });
  return { mockPersonalInfo };
});

vi.mock("@/lib/getResume", () => ({
  getResume: (locale: MatheusLocale) => ({ personalInfo: mockPersonalInfo(locale) }),
}));

describe("Footer", () => {
  describe("social links", () => {
    it("renders the GitHub link", () => {
      render(<Footer />);

      expect(
        screen.getByRole("link", { name: /github/i }),
      ).toBeInTheDocument();
    });

    it("GitHub link points to the correct URL", () => {
      render(<Footer />);

      expect(screen.getByRole("link", { name: /github/i })).toHaveAttribute(
        "href",
        "https://github.com/mock-person",
      );
    });

    it("renders the LinkedIn link", () => {
      render(<Footer />);

      expect(
        screen.getByRole("link", { name: /linkedin/i }),
      ).toBeInTheDocument();
    });

    it("LinkedIn link points to the correct URL", () => {
      render(<Footer />);

      expect(screen.getByRole("link", { name: /linkedin/i })).toHaveAttribute(
        "href",
        "https://linkedin.com/in/mock-person",
      );
    });

    it("social links open in a new tab", () => {
      render(<Footer />);

      const links = screen.getAllByRole("link");
      for (const link of links) {
        expect(link).toHaveAttribute("target", "_blank");
        expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
      }
    });

    it("Email link uses the email from the resume view", () => {
      render(<Footer />);

      expect(screen.getByRole("link", { name: /email/i })).toHaveAttribute(
        "href",
        "mailto:mock@example.com",
      );
    });
  });

  describe("copyright", () => {
    it("renders the developer name in the copyright", () => {
      render(<Footer />);

      expect(screen.getByText(/Mock Person/)).toBeInTheDocument();
    });

    it("renders the current year in the copyright", () => {
      render(<Footer />);

      const year = new Date().getFullYear().toString();
      expect(screen.getByText(new RegExp(year))).toBeInTheDocument();
    });
  });
});

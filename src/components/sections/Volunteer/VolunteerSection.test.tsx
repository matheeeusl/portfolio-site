import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import type { MatheusLocale } from "@/types";
import type { VolunteerView } from "@/lib/getResume";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import en from "@/i18n/matheus/en/common.json";
import ptBR from "@/i18n/matheus/pt-BR/common.json";
import { VolunteerSection } from "./VolunteerSection";

const { mockVolunteers } = vi.hoisted(() => {
  const mockVolunteers = (locale: "en" | "pt-BR"): VolunteerView[] => {
    const pt = locale === "pt-BR";
    return [
      {
        id: "vol-a",
        organization: pt ? "Organização A" : "Org A",
        role: pt ? "Professor" : "Teacher",
        description: pt ? "Ensino." : "Teaching.",
      },
      {
        id: "vol-b",
        organization: pt ? "Organização B" : "Org B",
        role: pt ? "Músico" : "Musician",
        description: pt ? "Música." : "Music.",
      },
    ];
  };
  return { mockVolunteers };
});

vi.mock("@/lib/getResume", () => ({
  getResume: (locale: MatheusLocale) => ({ volunteers: mockVolunteers(locale) }),
}));

function renderWithLocale(locale: MatheusLocale) {
  return render(
    <LocaleProvider locale={locale}>
      <VolunteerSection />
    </LocaleProvider>,
  );
}

describe("VolunteerSection", () => {
  describe("section header", () => {
    it("renders the section title in English", () => {
      renderWithLocale("en");
      expect(screen.getByText(en.volunteer.title)).toBeInTheDocument();
    });

    it("renders the section title in Portuguese", () => {
      renderWithLocale("pt-BR");
      expect(screen.getByText(ptBR.volunteer.title)).toBeInTheDocument();
    });

    it("renders the subtitle in English", () => {
      renderWithLocale("en");
      expect(screen.getByText(en.volunteer.subtitle)).toBeInTheDocument();
    });

    it("renders the subtitle in Portuguese", () => {
      renderWithLocale("pt-BR");
      expect(screen.getByText(ptBR.volunteer.subtitle)).toBeInTheDocument();
    });
  });

  describe("volunteer cards", () => {
    it("renders one card per volunteer role in the view, in order", () => {
      renderWithLocale("en");
      const cards = screen.getAllByTestId(/^volunteer-/);

      expect(cards.map((c) => c.dataset.testid)).toEqual([
        "volunteer-vol-a",
        "volunteer-vol-b",
      ]);
    });

    it("renders volunteer roles in Portuguese for pt-BR", () => {
      renderWithLocale("pt-BR");
      expect(screen.getByText("Professor")).toBeInTheDocument();
      expect(screen.getByText("Organização B")).toBeInTheDocument();
    });
  });

  describe("section attributes", () => {
    it("has id='volunteer'", () => {
      renderWithLocale("en");
      expect(document.getElementById("volunteer")).toBeInTheDocument();
    });
  });
});

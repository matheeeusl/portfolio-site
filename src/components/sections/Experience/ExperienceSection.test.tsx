import { render, screen, within } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import type { MatheusLocale } from "@/types";
import type { ExperienceView } from "@/lib/getResume";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import en from "@/i18n/matheus/en/common.json";
import ptBR from "@/i18n/matheus/pt-BR/common.json";
import { ExperienceSection } from "./ExperienceSection";

const { mockExperiences } = vi.hoisted(() => {
  const mockExperiences = (locale: "en" | "pt-BR"): ExperienceView[] => {
    const pt = locale === "pt-BR";
    return [
      {
        id: "exp-current",
        company: "Now Inc",
        role: pt ? "Engenheiro Atual" : "Current Engineer",
        summary: pt ? "Trabalho atual." : "Current work.",
        highlights: [],
        technologies: ["React"],
        period: { start: "2025-12", end: null, ongoing: true },
      },
      {
        id: "exp-old",
        company: "Then LLC",
        role: pt ? "Engenheiro Antigo" : "Former Engineer",
        summary: pt ? "Trabalho antigo." : "Past work.",
        highlights: [],
        technologies: ["Vue"],
        period: { start: "2019-01", end: "2021-06", ongoing: false },
      },
    ];
  };
  return { mockExperiences };
});

vi.mock("@/lib/getResume", () => ({
  getResume: (locale: MatheusLocale) => ({ experiences: mockExperiences(locale) }),
}));

function renderWithLocale(locale: MatheusLocale) {
  return render(
    <LocaleProvider locale={locale}>
      <ExperienceSection />
    </LocaleProvider>,
  );
}

describe("ExperienceSection", () => {
  describe("section title", () => {
    it("renders the section title in English", () => {
      renderWithLocale("en");
      expect(screen.getByText(en.sections.experience)).toBeInTheDocument();
    });

    it("renders the section title in Portuguese", () => {
      renderWithLocale("pt-BR");
      expect(screen.getByText(ptBR.sections.experience)).toBeInTheDocument();
    });
  });

  describe("timeline items", () => {
    it("renders one item per experience in the view, in order", () => {
      renderWithLocale("en");
      const items = screen.getAllByTestId(/^experience-/);

      expect(items.map((i) => i.dataset.testid)).toEqual([
        "experience-exp-current",
        "experience-exp-old",
      ]);
    });

    it("renders roles in Portuguese for pt-BR", () => {
      renderWithLocale("pt-BR");
      expect(screen.getByText("Engenheiro Atual")).toBeInTheDocument();
      expect(screen.getByText("Engenheiro Antigo")).toBeInTheDocument();
    });

    it("shows the English Present label for the ongoing role", () => {
      renderWithLocale("en");
      const item = screen.getByTestId("experience-exp-current");
      expect(item).toHaveTextContent(`2025-12 – ${en.experience.present}`);
    });

    it("shows the Portuguese Present label for the ongoing role", () => {
      renderWithLocale("pt-BR");
      const item = screen.getByTestId("experience-exp-current");
      expect(item).toHaveTextContent(`2025-12 – ${ptBR.experience.present}`);
    });

    it("shows the end date, not Present, for an ended role", () => {
      renderWithLocale("en");
      const item = screen.getByTestId("experience-exp-old");
      expect(item).toHaveTextContent("2019-01 – 2021-06");
      expect(
        within(item).queryByText(new RegExp(en.experience.present)),
      ).not.toBeInTheDocument();
    });
  });
});

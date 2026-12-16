import { render, screen, within } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import type { MatheusLocale } from "@/types";
import type { EducationView, PersonalInfoView } from "@/lib/getResume";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import en from "@/i18n/matheus/en/common.json";
import ptBR from "@/i18n/matheus/pt-BR/common.json";
import { About } from "./About";

const { mockResume } = vi.hoisted(() => {
  const mockResume = (locale: "en" | "pt-BR") => {
    const pt = locale === "pt-BR";
    const personalInfo: PersonalInfoView = {
      name: "Test Person",
      title: pt ? "Engenheiro" : "Engineer",
      location: "Test City",
      address: { locality: "Test City", region: "MC", country: "XX" },
      email: "test@example.com",
      github: "https://github.com/test",
      linkedin: "https://linkedin.com/in/test",
      bio: pt ? "Bio em português" : "English bio",
    };
    const education: EducationView[] = [
      {
        id: "edu-ongoing",
        institution: pt ? "Instituto Atual" : "Current Institute",
        degree: pt ? "Pós em Testes" : "Postgrad in Testing",
        description: pt ? "Em andamento." : "In progress.",
        period: { start: "2026", end: null, ongoing: true },
      },
      {
        id: "edu-ended",
        institution: pt ? "Universidade Antiga" : "Old University",
        degree: pt ? "Bacharelado" : "Bachelor",
        description: pt ? "Concluído." : "Finished.",
        period: { start: "2015", end: "2022", ongoing: false },
      },
    ];
    return {
      personalInfo,
      education,
      resumeHref: pt ? "/mock-cv-pt.pdf" : "/mock-cv-en.pdf",
      projects: [],
    };
  };
  return { mockResume };
});

vi.mock("@/lib/getResume", () => ({
  getResume: (locale: MatheusLocale) => mockResume(locale),
}));

function renderWithLocale(locale: MatheusLocale) {
  return render(
    <LocaleProvider locale={locale}>
      <About />
    </LocaleProvider>,
  );
}

function educationCard(institution: string) {
  return screen.getByText(institution).closest("li")!;
}

describe("About", () => {
  it("renders the section title in English", () => {
    renderWithLocale("en");
    expect(screen.getByText(en.sections.about)).toBeInTheDocument();
  });

  it("renders the section title in Portuguese", () => {
    renderWithLocale("pt-BR");
    expect(screen.getByText(ptBR.sections.about)).toBeInTheDocument();
  });

  it("renders the bio from the resume view in English", () => {
    renderWithLocale("en");
    expect(screen.getByText("English bio")).toBeInTheDocument();
  });

  it("renders the bio from the resume view in Portuguese", () => {
    renderWithLocale("pt-BR");
    expect(screen.getByText("Bio em português")).toBeInTheDocument();
  });

  it("links the resume download to the English PDF from the view", () => {
    renderWithLocale("en");
    expect(
      screen.getByRole("link", { name: en.about.downloadResume }),
    ).toHaveAttribute("href", "/mock-cv-en.pdf");
  });

  it("links the resume download to the Portuguese PDF from the view", () => {
    renderWithLocale("pt-BR");
    expect(
      screen.getByRole("link", { name: ptBR.about.downloadResume }),
    ).toHaveAttribute("href", "/mock-cv-pt.pdf");
  });

  describe("Education", () => {
    it("renders the education title in English", () => {
      renderWithLocale("en");
      expect(screen.getByText(en.sections.education)).toBeInTheDocument();
    });

    it("renders the education title in Portuguese", () => {
      renderWithLocale("pt-BR");
      expect(screen.getByText(ptBR.sections.education)).toBeInTheDocument();
    });

    it("renders one item per education entry, in order", () => {
      renderWithLocale("en");
      const items = within(
        screen.getByText(en.sections.education).parentElement!,
      ).getAllByRole("listitem");

      expect(items).toHaveLength(2);
      expect(items[0]).toHaveTextContent("Current Institute");
      expect(items[1]).toHaveTextContent("Old University");
    });

    it("shows the Present label for an ongoing entry in English", () => {
      renderWithLocale("en");
      expect(educationCard("Current Institute")).toHaveTextContent(
        `2026 – ${en.education.present}`,
      );
    });

    it("shows the Present label for an ongoing entry in Portuguese", () => {
      renderWithLocale("pt-BR");
      expect(educationCard("Instituto Atual")).toHaveTextContent(
        `2026 – ${ptBR.education.present}`,
      );
    });

    it("shows the end year for an ended entry", () => {
      renderWithLocale("en");
      const card = educationCard("Old University");

      expect(card).toHaveTextContent("2015 – 2022");
      expect(card).not.toHaveTextContent(en.education.present);
    });
  });
});

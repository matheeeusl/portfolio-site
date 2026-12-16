import { render } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { axe } from "vitest-axe";
import type { MatheusLocale } from "@/types";
import type { ResumeView } from "@/lib/getResume";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero/Hero";
import { About } from "@/components/sections/About/About";
import { ExperienceSection } from "@/components/sections/Experience/ExperienceSection";
import { ProjectsSection } from "@/components/sections/Projects/ProjectsSection";
import { SkillsSection } from "@/components/sections/Skills/SkillsSection";
import { VolunteerSection } from "@/components/sections/Volunteer/VolunteerSection";
import { Dashboard } from "@/components/backstage/Dashboard";

// A full resume view covering every case a section renders: ongoing and
// ended periods, a WIP project, a project without an image, several skill
// groups. Accessibility checks stay independent of the real resume content.
const { mockResume } = vi.hoisted(() => {
  const mockResume = (locale: "en" | "pt-BR"): ResumeView => {
    const pt = locale === "pt-BR";
    return {
      personalInfo: {
        name: "Mock Person",
        title: pt ? "Engenheiro de Testes" : "Test Engineer",
        location: "Mock City",
        address: { locality: "Mock City", region: "MC", country: "XX" },
        email: "mock@example.com",
        github: "https://github.com/mock-person",
        linkedin: "https://linkedin.com/in/mock-person",
        bio: pt ? "Bio de teste." : "Test bio.",
      },
      resumeHref: pt ? "/mock-cv-pt.pdf" : "/mock-cv-en.pdf",
      education: [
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
      ],
      experiences: [
        {
          id: "exp-current",
          company: "Now Inc",
          role: pt ? "Engenheiro Atual" : "Current Engineer",
          summary: pt ? "Trabalho atual." : "Current work.",
          highlights: [pt ? "Destaque." : "Highlight."],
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
      ],
      projects: [
        {
          id: "proj-wip",
          title: "Mock WIP Project",
          description: pt ? "Projeto em andamento." : "Work in progress.",
          technologies: ["Next.js"],
          githubUrl: "https://github.com/mock/wip",
          liveUrl: "https://wip.example.com",
          imageUrl: "/mock.jpg",
          featured: true,
          wip: true,
        },
        {
          id: "proj-plain",
          title: "Mock Plain Project",
          description: pt ? "Projeto simples." : "Plain project.",
          technologies: ["Go"],
          githubUrl: "https://github.com/mock/plain",
          featured: false,
          wip: false,
        },
      ],
      skillGroups: [
        { category: "frontend", skills: ["Mock React"] },
        { category: "testing", skills: ["Mock Vitest"] },
      ],
      volunteers: [
        {
          id: "vol-a",
          organization: pt ? "Organização A" : "Org A",
          role: pt ? "Professor" : "Teacher",
          description: pt ? "Ensino." : "Teaching.",
        },
      ],
    };
  };
  return { mockResume };
});

vi.mock("@/lib/getResume", () => ({
  getResume: (locale: MatheusLocale) => mockResume(locale),
}));

function renderPage(locale: MatheusLocale) {
  document.documentElement.lang = locale;
  return render(
    <LocaleProvider locale={locale}>
      <Header />
      <main id="content">
        <Hero />
        <About />
        <ExperienceSection />
        <ProjectsSection />
        <SkillsSection />
        <VolunteerSection />
      </main>
      <Footer />
    </LocaleProvider>,
  );
}

describe("Accessibility (WCAG AA)", () => {
  it(
    "has no violations for the English locale",
    async () => {
      const { container } = renderPage("en");
      const results = await axe(container, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
      });
      expect(results).toHaveNoViolations();
    },
    15000,
  );

  it(
    "has no violations for the Portuguese locale",
    async () => {
      const { container } = renderPage("pt-BR");
      const results = await axe(container, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
      });
      expect(results).toHaveNoViolations();
    },
    15000,
  );

  it.each(["breakdown", "visits"] as const)(
    "has no violations on the Backstage dashboard's %s tab",
    async (view) => {
      const at = (iso: string) => new Date(iso);
      const visit = (id: string, target: string) => ({
        id,
        source: "linkedin",
        deviceClass: "mobile",
        startedAt: at("2026-12-14T12:00:00Z"),
        events: [
          { kind: "page-view" as const, locale: "en", at: at("2026-12-14T12:00:00Z") },
          { kind: "click" as const, target, at: at("2026-12-14T12:00:42Z") },
        ],
      });
      const { container } = render(
        <main>
          <Dashboard
            site="matheus"
            range="30d"
            source="linkedin"
            view={view}
            now={at("2026-12-15T19:00:00Z")}
            data={{
              visitsPerDay: [
                { day: "2026-12-14", visits: 3, engaged: 1 },
                { day: "2026-12-15", visits: 1, engaged: 0 },
              ],
              sources: [
                { source: "linkedin", visits: 2, engaged: 1 },
                { source: "site:melissa", visits: 1, engaged: 0 },
              ],
              clicks: [
                { group: "project", targets: [{ key: "project:shop:repo", count: 1 }] },
                { group: "site", targets: [{ key: "site:melissa", count: 1 }] },
                { group: "section", targets: [{ key: "section:about", count: 1 }] },
              ],
              pageViewsPerLocale: [{ key: "en", count: 4 }],
              visitsPerDeviceClass: [{ key: "mobile", count: 4 }],
              botViews: 5,
              lastVisitAt: at("2026-12-15T16:00:00Z"),
            }}
            visits={[visit("v1", "project:shop:repo"), visit("v2", "section:about")]}
          />
        </main>,
      );
      const results = await axe(container, {
        runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
      });
      expect(results).toHaveNoViolations();
    },
    15000,
  );
});

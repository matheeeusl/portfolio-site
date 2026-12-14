import { describe, it, expect } from "vitest";
import type {
  Education,
  Experience,
  PersonalInfo,
  Project,
  Skill,
  Volunteer,
} from "@/types";
import { getResume } from "./getResume";
import type { ResumeData } from "./getResume";

function project(overrides: Partial<Project> & Pick<Project, "id">): Project {
  return {
    title: `Title ${overrides.id}`,
    description: {
      en: `English ${overrides.id}`,
      "pt-BR": `Português ${overrides.id}`,
    },
    technologies: ["React"],
    githubUrl: `https://github.com/mock/${overrides.id}`,
    featured: false,
    ...overrides,
  };
}

const personalInfo: PersonalInfo = {
  name: "Test Person",
  title: { en: "Engineer", "pt-BR": "Engenheiro" },
  location: "Test City",
  address: { locality: "Test City", region: "TS", country: "XX" },
  email: "test@example.com",
  github: "https://github.com/test",
  linkedin: "https://linkedin.com/in/test",
  bio: { en: "English bio", "pt-BR": "Bio em português" },
};

function educationEntry(
  overrides: Partial<Education> & Pick<Education, "id">,
): Education {
  return {
    institution: {
      en: `Institution ${overrides.id}`,
      "pt-BR": `Instituição ${overrides.id}`,
    },
    degree: { en: `Degree ${overrides.id}`, "pt-BR": `Grau ${overrides.id}` },
    startYear: 2015,
    endYear: 2019,
    location: "Test City",
    description: {
      en: `About ${overrides.id}`,
      "pt-BR": `Sobre ${overrides.id}`,
    },
    ...overrides,
  };
}

function resumeData(overrides: Partial<ResumeData> = {}): ResumeData {
  return {
    personalInfo,
    education: [],
    projects: [],
    resumePdfs: { en: "/cv-en.pdf", "pt-BR": "/cv-pt.pdf" },
    skills: [],
    experiences: [],
    volunteers: [],
    ...overrides,
  };
}

function experience(
  overrides: Partial<Experience> & Pick<Experience, "id">,
): Experience {
  return {
    company: `Company ${overrides.id}`,
    role: { en: `Role ${overrides.id}`, "pt-BR": `Cargo ${overrides.id}` },
    startDate: "2020-01",
    endDate: "2022-06",
    summary: {
      en: `Summary ${overrides.id}`,
      "pt-BR": `Resumo ${overrides.id}`,
    },
    highlights: [
      { en: "First highlight", "pt-BR": "Primeiro destaque" },
      { en: "Second highlight", "pt-BR": "Segundo destaque" },
    ],
    technologies: ["React", "Node.js"],
    ...overrides,
  };
}

function volunteer(
  overrides: Partial<Volunteer> & Pick<Volunteer, "id">,
): Volunteer {
  return {
    organization: {
      en: `Org ${overrides.id}`,
      "pt-BR": `Org ${overrides.id} PT`,
    },
    role: { en: `Helper ${overrides.id}`, "pt-BR": `Ajudante ${overrides.id}` },
    startDate: "2018-01",
    endDate: null,
    description: {
      en: `Volunteer ${overrides.id}`,
      "pt-BR": `Voluntário ${overrides.id}`,
    },
    ...overrides,
  };
}

function data(projects: Project[], skills: Skill[] = []): ResumeData {
  return resumeData({ projects, skills });
}

function skill(name: string, category: Skill["category"]): Skill {
  return { name, category, level: "advanced" };
}

describe("getResume", () => {
  describe("projects", () => {
    it("leaves out hidden projects", () => {
      const resume = getResume(
        "en",
        data([
          project({ id: "visible" }),
          project({ id: "hidden", hidden: true }),
        ]),
      );

      expect(resume.projects.map((p) => p.id)).toEqual(["visible"]);
    });

    it("keeps the original order of visible projects", () => {
      const resume = getResume(
        "en",
        data([
          project({ id: "a" }),
          project({ id: "b", hidden: true }),
          project({ id: "c" }),
          project({ id: "d" }),
        ]),
      );

      expect(resume.projects.map((p) => p.id)).toEqual(["a", "c", "d"]);
    });

    it("marks WIP projects and leaves others not WIP", () => {
      const resume = getResume(
        "en",
        data([project({ id: "wip", wip: true }), project({ id: "done" })]),
      );

      expect(resume.projects.map((p) => [p.id, p.wip])).toEqual([
        ["wip", true],
        ["done", false],
      ]);
    });

    it("returns the English description for en", () => {
      const resume = getResume("en", data([project({ id: "x" })]));

      expect(resume.projects[0].description).toBe("English x");
    });

    it("returns the Portuguese description for pt-BR", () => {
      const resume = getResume("pt-BR", data([project({ id: "x" })]));

      expect(resume.projects[0].description).toBe("Português x");
    });

    it("passes through links, image, technologies and featured", () => {
      const resume = getResume(
        "en",
        data([
          project({
            id: "full",
            title: "Full",
            technologies: ["Vue", "Go"],
            githubUrl: "https://github.com/mock/full",
            liveUrl: "https://full.example.com",
            imageUrl: "/full.jpg",
            featured: true,
          }),
          project({ id: "bare" }),
        ]),
      );

      expect(resume.projects[0]).toEqual({
        id: "full",
        title: "Full",
        description: "English full",
        technologies: ["Vue", "Go"],
        githubUrl: "https://github.com/mock/full",
        liveUrl: "https://full.example.com",
        imageUrl: "/full.jpg",
        featured: true,
        wip: false,
      });
      expect(resume.projects[1].liveUrl).toBeUndefined();
      expect(resume.projects[1].imageUrl).toBeUndefined();
    });

    it("returns no projects when every project is hidden", () => {
      const resume = getResume(
        "en",
        data([project({ id: "h", hidden: true })]),
      );

      expect(resume.projects).toEqual([]);
    });
  });

  describe("personal info", () => {
    it("returns the English title and bio for en", () => {
      const { personalInfo: info } = getResume("en", resumeData());

      expect(info.title).toBe("Engineer");
      expect(info.bio).toBe("English bio");
    });

    it("returns the Portuguese title and bio for pt-BR", () => {
      const { personalInfo: info } = getResume("pt-BR", resumeData());

      expect(info.title).toBe("Engenheiro");
      expect(info.bio).toBe("Bio em português");
    });

    it("passes through name, location and contact links", () => {
      const { personalInfo: info } = getResume("en", resumeData());

      expect(info).toMatchObject({
        name: "Test Person",
        location: "Test City",
        email: "test@example.com",
        github: "https://github.com/test",
        linkedin: "https://linkedin.com/in/test",
      });
    });

    it.each(["en", "pt-BR"] as const)(
      "passes through the structured address for %s",
      (locale) => {
        const { personalInfo: info } = getResume(locale, resumeData());

        expect(info.address).toEqual({
          locality: "Test City",
          region: "TS",
          country: "XX",
        });
      },
    );
  });

  describe("resume PDF", () => {
    it("links the English PDF for en", () => {
      expect(getResume("en", resumeData()).resumeHref).toBe("/cv-en.pdf");
    });

    it("links the Portuguese PDF for pt-BR", () => {
      expect(getResume("pt-BR", resumeData()).resumeHref).toBe("/cv-pt.pdf");
    });
  });

  describe("education", () => {
    it("returns institution, degree and description in English for en", () => {
      const resume = getResume(
        "en",
        resumeData({ education: [educationEntry({ id: "u" })] }),
      );

      expect(resume.education[0]).toMatchObject({
        id: "u",
        institution: "Institution u",
        degree: "Degree u",
        description: "About u",
      });
    });

    it("returns institution, degree and description in Portuguese for pt-BR", () => {
      const resume = getResume(
        "pt-BR",
        resumeData({ education: [educationEntry({ id: "u" })] }),
      );

      expect(resume.education[0]).toMatchObject({
        institution: "Instituição u",
        degree: "Grau u",
        description: "Sobre u",
      });
    });

    it("gives an ended entry a period that is not ongoing", () => {
      const resume = getResume(
        "en",
        resumeData({
          education: [
            educationEntry({ id: "done", startYear: 2015, endYear: 2022 }),
          ],
        }),
      );

      expect(resume.education[0].period).toEqual({
        start: "2015",
        end: "2022",
        ongoing: false,
      });
    });

    it("gives an entry with no end year an ongoing period", () => {
      const resume = getResume(
        "en",
        resumeData({
          education: [
            educationEntry({ id: "now", startYear: 2026, endYear: null }),
          ],
        }),
      );

      expect(resume.education[0].period).toEqual({
        start: "2026",
        end: null,
        ongoing: true,
      });
    });

    it("keeps the original order of education entries", () => {
      const resume = getResume(
        "en",
        resumeData({
          education: [educationEntry({ id: "b" }), educationEntry({ id: "a" })],
        }),
      );

      expect(resume.education.map((e) => e.id)).toEqual(["b", "a"]);
    });
  });

  describe("experiences", () => {
    it("returns role, summary and highlights in English for en", () => {
      const resume = getResume(
        "en",
        resumeData({ experiences: [experience({ id: "x" })] }),
      );

      expect(resume.experiences[0]).toMatchObject({
        id: "x",
        company: "Company x",
        role: "Role x",
        summary: "Summary x",
        highlights: ["First highlight", "Second highlight"],
        technologies: ["React", "Node.js"],
      });
    });

    it("returns role, summary and highlights in Portuguese for pt-BR", () => {
      const resume = getResume(
        "pt-BR",
        resumeData({ experiences: [experience({ id: "x" })] }),
      );

      expect(resume.experiences[0]).toMatchObject({
        role: "Cargo x",
        summary: "Resumo x",
        highlights: ["Primeiro destaque", "Segundo destaque"],
      });
    });

    it("gives an ended experience a period that is not ongoing", () => {
      const resume = getResume(
        "en",
        resumeData({
          experiences: [
            experience({ id: "old", startDate: "2019-03", endDate: "2021-08" }),
          ],
        }),
      );

      expect(resume.experiences[0].period).toEqual({
        start: "2019-03",
        end: "2021-08",
        ongoing: false,
      });
    });

    it("gives an experience with no end date an ongoing period", () => {
      const resume = getResume(
        "en",
        resumeData({
          experiences: [
            experience({ id: "now", startDate: "2025-12", endDate: null }),
          ],
        }),
      );

      expect(resume.experiences[0].period).toEqual({
        start: "2025-12",
        end: null,
        ongoing: true,
      });
    });

    it("keeps the original order of experiences", () => {
      const resume = getResume(
        "en",
        resumeData({
          experiences: [experience({ id: "b" }), experience({ id: "a" })],
        }),
      );

      expect(resume.experiences.map((e) => e.id)).toEqual(["b", "a"]);
    });
  });

  describe("volunteer roles", () => {
    it("returns organization, role and description in English for en", () => {
      const resume = getResume(
        "en",
        resumeData({ volunteers: [volunteer({ id: "v" })] }),
      );

      expect(resume.volunteers).toEqual([
        {
          id: "v",
          organization: "Org v",
          role: "Helper v",
          description: "Volunteer v",
        },
      ]);
    });

    it("returns organization, role and description in Portuguese for pt-BR", () => {
      const resume = getResume(
        "pt-BR",
        resumeData({ volunteers: [volunteer({ id: "v" })] }),
      );

      expect(resume.volunteers[0]).toMatchObject({
        organization: "Org v PT",
        role: "Ajudante v",
        description: "Voluntário v",
      });
    });

    it("keeps the original order of volunteer roles", () => {
      const resume = getResume(
        "en",
        resumeData({
          volunteers: [volunteer({ id: "2" }), volunteer({ id: "1" })],
        }),
      );

      expect(resume.volunteers.map((v) => v.id)).toEqual(["2", "1"]);
    });
  });

  describe("skill groups", () => {
    it("groups skills by category, keeping their order within a group", () => {
      const resume = getResume(
        "en",
        data(
          [],
          [
            skill("React", "frontend"),
            skill("Node.js", "backend"),
            skill("Vue", "frontend"),
          ],
        ),
      );

      expect(resume.skillGroups).toEqual([
        { category: "frontend", skills: ["React", "Vue"] },
        { category: "backend", skills: ["Node.js"] },
      ]);
    });

    it("orders groups by the fixed category order, not by data order", () => {
      const resume = getResume(
        "en",
        data(
          [],
          [
            skill("Docker", "devops"),
            skill("Vitest", "testing"),
            skill("Redux", "state"),
            skill("Shopify", "ecommerce"),
            skill("Node.js", "backend"),
            skill("React", "frontend"),
          ],
        ),
      );

      expect(resume.skillGroups.map((g) => g.category)).toEqual([
        "frontend",
        "backend",
        "state",
        "testing",
        "ecommerce",
        "devops",
      ]);
    });

    it("leaves out categories with no skills", () => {
      const resume = getResume(
        "en",
        data([], [skill("Vitest", "testing"), skill("React", "frontend")]),
      );

      expect(resume.skillGroups.map((g) => g.category)).toEqual([
        "frontend",
        "testing",
      ]);
    });

    it("returns no groups when there are no skills", () => {
      expect(getResume("en", data([])).skillGroups).toEqual([]);
    });
  });

  it("uses the real resume data when no data is given", () => {
    const resume = getResume("en");

    expect(Array.isArray(resume.projects)).toBe(true);
  });
});

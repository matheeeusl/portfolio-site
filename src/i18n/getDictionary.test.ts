import { describe, it, expect } from "vitest";
import type { SkillCategory } from "@/types";
import { locales } from "./config";
import { getDictionary } from "./getDictionary";

function keyPaths(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null) return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    keyPaths(child, prefix ? `${prefix}.${key}` : key),
  );
}

const ALL_SKILL_CATEGORIES: SkillCategory[] = [
  "frontend",
  "backend",
  "state",
  "testing",
  "ecommerce",
  "devops",
];

describe("getDictionary", () => {
  it("has exactly the same keys in every locale", () => {
    const [first, ...rest] = locales;
    const expected = keyPaths(getDictionary(first)).sort();

    for (const locale of rest) {
      expect(keyPaths(getDictionary(locale)).sort()).toEqual(expected);
    }
  });

  it.each(locales)(
    "has a non-empty title for every skill category in %s",
    (locale) => {
      const titles: Record<string, string> =
        getDictionary(locale).skills.categories;

      for (const category of ALL_SKILL_CATEGORIES) {
        expect(titles[category]?.trim()).toBeTruthy();
      }
    },
  );
});

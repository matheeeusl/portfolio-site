import { describe, it, expect } from "vitest";
import type { SkillCategory } from "@/types";
import { getDictionary } from "./getDictionary";
import { getSite } from "./sites";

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

const matheusLocales = getSite("matheus").locales;
const melissaLocales = getSite("melissa").locales;

describe("getDictionary", () => {
  it("has exactly the same keys in every locale of the Owner's Site", () => {
    const [first, ...rest] = matheusLocales;
    const expected = keyPaths(getDictionary("matheus", first)).sort();

    for (const locale of rest) {
      expect(keyPaths(getDictionary("matheus", locale)).sort()).toEqual(expected);
    }
  });

  it("has exactly the same keys in every locale of Melissa's Site", () => {
    const [first, ...rest] = melissaLocales;
    const expected = keyPaths(getDictionary("melissa", first)).sort();

    for (const locale of rest) {
      expect(keyPaths(getDictionary("melissa", locale)).sort()).toEqual(expected);
    }
  });

  it.each(melissaLocales)("has no empty text in Melissa's %s dictionary", (locale) => {
    const texts = keyPaths(getDictionary("melissa", locale)).map((path) =>
      path.split(".").reduce<unknown>(
        (value, key) => (value as Record<string, unknown>)[key],
        getDictionary("melissa", locale),
      ),
    );

    for (const text of texts) expect(String(text).trim()).toBeTruthy();
  });

  it("keeps each Site's own text apart", () => {
    expect(getDictionary("matheus", "en")).not.toEqual(getDictionary("melissa", "en"));
  });

  it.each(matheusLocales)(
    "has a non-empty title for every skill category in %s",
    (locale) => {
      const titles: Record<string, string> =
        getDictionary("matheus", locale).skills.categories;

      for (const category of ALL_SKILL_CATEGORIES) {
        expect(titles[category]?.trim()).toBeTruthy();
      }
    },
  );
});

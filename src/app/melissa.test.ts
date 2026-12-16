import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it, expect } from "vitest";

const css = readFileSync(join(process.cwd(), "src/app/melissa.css"), "utf8");

/** The `--mel-*` hex values declared in a block (`:root` or `.dark`). */
function tokens(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  const block = css.slice(start, css.indexOf("}", start));
  return Object.fromEntries(
    [...block.matchAll(/--mel-([a-z-]+):\s*(#[0-9a-f]{6});/g)].map(
      ([, name, hex]) => [name, hex],
    ),
  );
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// Text token on background token, as the components pair them.
const pairs: [string, string][] = [
  ["text", "bg"],
  ["text", "surface"],
  ["text", "band"],
  ["text", "card"],
  ["body", "surface"],
  ["body", "card"],
  ["soft", "bg"],
  ["soft", "surface"],
  ["muted", "bg"],
  ["muted", "card"],
  ["muted", "slip"],
  ["accent", "bg"],
  ["accent", "surface"],
  ["accent", "card"],
  ["accent", "slip"],
  ["on-accent", "accent"],
  ["btn-text", "btn"],
  ["text", "spine-light"],
];

describe("Melissa's Site tokens", () => {
  it.each([":root", ".dark"])("declares the same tokens in %s", (selector) => {
    expect(Object.keys(tokens(selector)).sort()).toEqual(
      Object.keys(tokens(":root")).sort(),
    );
  });

  describe.each([
    ["light", ":root"],
    ["dark", ".dark"],
  ])("in the %s theme", (_theme, selector) => {
    const values = tokens(selector);

    it.each(pairs)("gives %s text on %s at least 4.5:1", (fg, bg) => {
      expect(contrast(values[fg], values[bg])).toBeGreaterThanOrEqual(4.5);
    });

    it("gives accent text on band at least 4.5:1, with the band's own accent", () => {
      const onBand = tokens(
        selector === ":root" ? ".mel-on-band" : ".dark .mel-on-band",
      );
      expect(contrast(onBand.accent, values.band)).toBeGreaterThanOrEqual(4.5);
    });
  });

  // Paper colors are the same in both themes (the spines, the sticky note).
  describe("fixed paper colors", () => {
    const fixed = Object.fromEntries(
      [...css.matchAll(/--color-mel-([a-z-]+):\s*(#[0-9a-f]{6});/g)].map(
        ([, name, hex]) => [name, hex],
      ),
    );

    it.each([
      ["paper", "deep"],
      ["ink", "clay"],
      ["ink", "sand"],
      ["ink", "sticky"],
      ["ink-accent", "sticky"],
      ["slot-label", "slot"],
      ["slot-label", "slot-alt"],
    ])("gives %s text on %s at least 4.5:1", (fg, bg) => {
      expect(contrast(fixed[fg], fixed[bg])).toBeGreaterThanOrEqual(4.5);
    });

    // Polaroids are paper in both themes, so their captions use the fixed inks.
    describe.each([
      ["light", ":root"],
      ["dark", ".dark"],
    ])("on the %s theme's polaroid", (_theme, selector) => {
      const polaroid = tokens(selector).polaroid;

      it.each(["ink", "ink-soft", "ink-muted"])(
        "gives %s text at least 4.5:1",
        (fg) => {
          expect(contrast(fixed[fg], polaroid)).toBeGreaterThanOrEqual(4.5);
        },
      );
    });
  });
});

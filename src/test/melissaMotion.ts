import { expect } from "vitest";

/** A class that moves or animates something: hover/focus transforms, sway, transitions. */
const moving =
  /(^|:)(animate-|transition|duration-|ease-)|hover:|focus-visible:-?(translate|rotate)|\[animation-play-state/;

/**
 * Melissa's motion (#75): the element moves, and only behind `motion-safe:`,
 * so Reduce motion leaves it still.
 */
export function expectMotionSafe(element: Element) {
  const classes = [...element.classList].filter((name) => moving.test(name));
  expect(classes.length).toBeGreaterThan(0);
  for (const name of classes) expect(name).toMatch(/^motion-safe:/);
}

/** The paper's hover transition: 0.3s, Melissa's paper easing. */
export const paperTransition = [
  "motion-safe:duration-300",
  "motion-safe:ease-mel-paper",
];

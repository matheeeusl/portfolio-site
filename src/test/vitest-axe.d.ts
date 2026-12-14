import type { AxeMatchers } from "vitest-axe/matchers";

// vitest-axe only declares its matchers on the legacy global `Vi` namespace,
// which Vitest 4 no longer reads. Register them on vitest's Matchers instead.
declare module "vitest" {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unused-vars
  interface Matchers<T = unknown> extends AxeMatchers {}
}

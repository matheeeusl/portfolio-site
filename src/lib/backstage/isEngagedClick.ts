/**
 * Whether a Click makes its Visit an Engaged Visit (GLOSSARY.md): anything but
 * a section link. The SQL in readDashboard repeats this rule as
 * `target NOT LIKE 'section:%'`; its integration tests keep the two in step.
 */
export function isEngagedClick(target: string): boolean {
  return !target.startsWith("section:");
}

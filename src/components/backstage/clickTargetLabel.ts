import { parseSite } from "@/i18n/sites";
import { siteFirstName } from "./SourceName";

const otherSitePlaces: Record<string, string> = { note: "sticky note", family: "Family line" };

/**
 * A Click Target as the Owner reads it: `cypher-system · repo`, `email-copy`,
 * `resume download`, `Matheus · sticky note`.
 */
export function clickTargetLabel(target: string): string {
  const [group, name, action] = target.split(":");
  if (group === "site") {
    const site = parseSite(name);
    const who = site === null ? name : siteFirstName(site);
    const place = action === undefined ? undefined : (otherSitePlaces[action] ?? action);
    return place === undefined ? who : `${who} · ${place}`;
  }
  if (group === "project") return `${name.replace(/^proj-/, "")} · ${action}`;
  if (group === "resume") return "resume download";
  return name;
}

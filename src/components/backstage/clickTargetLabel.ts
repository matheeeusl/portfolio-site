/** A Click Target as the Owner reads it: `cypher-system · repo`, `email-copy`, `resume download`. */
export function clickTargetLabel(target: string): string {
  const [group, name, action] = target.split(":");
  if (group === "project") return `${name.replace(/^proj-/, "")} · ${action}`;
  if (group === "resume") return "resume download";
  return name;
}

/** The part of a session Backstage looks at: the GitHub account's numeric id. */
export interface BackstageSession {
  user?: { githubId?: string | null };
}

export type BackstageAccess = "sign-in" | "not-found" | "dashboard";

/**
 * The Owner rule, in one place: who sees what at /backstage.
 * - nobody signed in → the sign-in button;
 * - the Owner (the GitHub id in OWNER_GITHUB_ID) → the dashboard;
 * - anyone else, or any session while the Owner isn't configured → a 404.
 *   It fails closed: an unset OWNER_GITHUB_ID lets nobody in.
 */
export function backstageAccess(
  session: BackstageSession | null,
  ownerGithubId: string | undefined,
): BackstageAccess {
  if (session === null) return "sign-in";

  const owner = ownerGithubId?.trim() ?? "";
  const githubId = session.user?.githubId ?? "";
  if (owner === "" || githubId !== owner) return "not-found";

  return "dashboard";
}

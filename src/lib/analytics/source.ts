export interface SourceInput {
  /** The `ref` query parameter of the landing URL, if any. */
  ref: string | null;
  /** `document.referrer` of the first Page View, if any. */
  referrer: string | null;
  /** The site's own host, whose referrals are not a Source. */
  siteHost: string;
}

// The tags the Owner puts on shared links, like ?ref=linkedin-post.
const refPattern = /^[a-z0-9.-]{1,32}$/;

/**
 * Where a Visit came from: the `ref` tag when it is a valid one, else the
 * referring site's host without `www.`, else `direct`. The referrer's path and
 * query are never kept (ADR 0001).
 */
export function source({ ref, referrer, siteHost }: SourceInput): string {
  const tag = ref?.toLowerCase() ?? "";
  if (refPattern.test(tag)) return tag;
  const host = referrer ? referringHost(referrer) : null;
  if (host === null || host === withoutWww(siteHost)) return "direct";
  return host;
}

/** The host of a referrer URL without `www.`, or null when it has none. */
function referringHost(referrer: string): string | null {
  if (!URL.canParse(referrer)) return null;
  const { hostname } = new URL(referrer);
  return hostname === "" ? null : withoutWww(hostname);
}

function withoutWww(host: string): string {
  return host.replace(/^www\./, "");
}

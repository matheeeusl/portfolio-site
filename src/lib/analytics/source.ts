import type { Site } from "@/types";

export interface SourceInput {
  /** The `ref` query parameter of the landing URL, if any. */
  ref: string | null;
  /** `document.referrer` of the first Page View, if any. */
  referrer: string | null;
  /** The domain's own host, whose referrals are never a host Source. */
  siteHost: string;
  /** The Site the Visit is on. */
  site: Site;
  /** Each Site's base path, e.g. { matheus: "/matheus", … }. */
  sitePaths: Readonly<Record<Site, string>>;
}

// The tags the Owner puts on shared links, like ?ref=linkedin-post.
const refPattern = /^[a-z0-9.-]{1,32}$/;

/**
 * Where a Visit came from, first match wins:
 * 1. the `ref` tag, when it is a valid one;
 * 2. the other Site (`site:melissa`), when the referrer is on our own host
 *    under that Site's base path;
 * 3. the referring site's host without `www.`;
 * 4. `direct`, including a referrer elsewhere on our own host.
 * The referrer's path and query are never kept, only a Site name (ADR 0001).
 * `site:` can't collide with a ref tag or a host: neither can hold a colon.
 */
export function source({ ref, referrer, siteHost, site, sitePaths }: SourceInput): string {
  const tag = ref?.toLowerCase() ?? "";
  if (refPattern.test(tag)) return tag;

  const url = referrer && URL.canParse(referrer) ? new URL(referrer) : null;
  const host = url && url.hostname !== "" ? withoutWww(url.hostname) : null;
  if (url === null || host === null) return "direct";
  if (host !== withoutWww(siteHost)) return host;

  const from = siteOfPath(url.pathname, sitePaths);
  return from !== null && from !== site ? `site:${from}` : "direct";
}

/** The Site whose base path starts `pathname` (any case), or null. */
function siteOfPath(pathname: string, sitePaths: Readonly<Record<Site, string>>): Site | null {
  const first = `/${pathname.split("/")[1] ?? ""}`.toLowerCase();
  const entry = (Object.entries(sitePaths) as [Site, string][]).find(([, path]) => path === first);
  return entry ? entry[0] : null;
}

function withoutWww(host: string): string {
  return host.replace(/^www\./, "");
}

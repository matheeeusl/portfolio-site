import type { Site } from "@/types";
import { getSite, parseSite } from "@/i18n/sites";

/** How Backstage calls a Site: its person's first name, e.g. Melissa. */
export function siteFirstName(site: Site): string {
  return getSite(site).name.split(" ")[0];
}

/** The Site a reserved `site:` Source names, or null for any other Source. */
function sourceSite(source: string): Site | null {
  return source.startsWith("site:") ? parseSite(source.slice("site:".length)) : null;
}

/** A Source as plain text: `site:melissa` reads "Melissa's Site", others as they are. */
export function sourceText(source: string): string {
  const site = sourceSite(source);
  return site === null ? source : `${siteFirstName(site)}'s Site`;
}

/** A Source in a table or chip: the other Site gets a Site badge. */
export const SourceName = ({ source }: { source: string }) => {
  const site = sourceSite(source);
  if (site === null) return <>{source}</>;

  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-violet-700 uppercase dark:text-violet-300"
      >
        Site
      </span>
      <span aria-hidden="true">{siteFirstName(site)}</span>
      <span className="sr-only">{sourceText(source)}</span>
    </span>
  );
};

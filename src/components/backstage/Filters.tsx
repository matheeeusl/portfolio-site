import type { Site } from "@/types";
import { sites } from "@/i18n/sites";
import type { RangeKey } from "@/lib/backstage/parseRange";
import type { BackstageView } from "./backstageHref";
import { backstageHref } from "./backstageHref";
import { SourceName, siteFirstName, sourceText } from "./SourceName";

const ranges: { key: RangeKey; label: string }[] = [
  { key: "7d", label: "7 days" },
  { key: "30d", label: "30 days" },
  { key: "90d", label: "90 days" },
];

interface FiltersProps {
  site: Site;
  range: RangeKey;
  source?: string;
  view: BackstageView;
}

const segment =
  "rounded-md px-2.5 py-1 text-sm text-gray-600 hover:text-gray-900 aria-[current=page]:bg-white aria-[current=page]:text-gray-900 aria-[current=page]:shadow-sm dark:text-slate-400 dark:hover:text-slate-100 dark:aria-[current=page]:bg-slate-700 dark:aria-[current=page]:text-slate-100";

/**
 * The Site switch, the range links, and the Source filter as a chip that
 * removes it. Switching Site keeps the range and tab; a Source rarely exists on
 * both Sites, so it drops the filter.
 */
export const Filters = ({ site, range, source, view }: FiltersProps) => (
  <div className="flex flex-wrap items-center gap-2">
    <nav aria-label="Site" className="flex gap-1 rounded-lg bg-violet-500/10 p-1">
      {sites.map((s) => (
        <a
          key={s}
          href={backstageHref({ site: s, range, view })}
          aria-current={s === site ? "page" : undefined}
          className={segment}
        >
          {siteFirstName(s)}
        </a>
      ))}
    </nav>
    <nav aria-label="Range" className="flex gap-1 rounded-lg bg-gray-100 p-1 dark:bg-slate-900">
      {ranges.map((r) => (
        <a
          key={r.key}
          data-range={r.key}
          href={backstageHref({ site, range: r.key, source, view })}
          aria-current={r.key === range ? "page" : undefined}
          className={segment}
        >
          {r.label}
        </a>
      ))}
    </nav>
    {source !== undefined && (
      <a
        href={backstageHref({ site, range, view })}
        aria-label={`Source: ${sourceText(source)}, remove filter`}
        className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/40 bg-blue-500/10 px-3 py-1 text-sm text-blue-700 hover:bg-blue-500/20 dark:text-blue-300"
      >
        Source:{" "}
        <strong>
          <SourceName source={source} />
        </strong> <span aria-hidden="true">✕</span>
      </a>
    )}
  </div>
);

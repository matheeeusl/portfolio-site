import { defaultRange } from "@/lib/backstage/parseRange";
import type { RangeKey } from "@/lib/backstage/parseRange";

const ranges: { key: RangeKey; label: string }[] = [
  { key: "7d", label: "7 days" },
  { key: "30d", label: "30 days" },
  { key: "90d", label: "90 days" },
];

/** Backstage's URL for a range and an optional Source, leaving out the defaults. */
export function backstageHref({ range, source }: { range: RangeKey; source?: string }): string {
  const params = new URLSearchParams();
  if (range !== defaultRange) params.set("range", range);
  if (source !== undefined) params.set("source", source);
  const query = params.toString();
  return query === "" ? "/backstage" : `/backstage?${query}`;
}

interface FiltersProps {
  range: RangeKey;
  source?: string;
  /** The Sources to offer, from the range's Visits. */
  sources: string[];
}

const linkClass =
  "rounded-md px-2.5 py-1 text-sm text-gray-600 hover:bg-gray-100 hover:text-gray-900 aria-[current=page]:bg-blue-500 aria-[current=page]:text-white dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100";

/** The range and Source links; each keeps the other's choice. */
export const Filters = ({ range, source, sources }: FiltersProps) => {
  const offered = source !== undefined && !sources.includes(source) ? [source, ...sources] : sources;

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <nav aria-label="Range" className="flex gap-1">
        {ranges.map((r) => (
          <a
            key={r.key}
            data-range={r.key}
            href={backstageHref({ range: r.key, source })}
            aria-current={r.key === range ? "page" : undefined}
            className={linkClass}
          >
            {r.label}
          </a>
        ))}
      </nav>
      <nav aria-label="Source" className="flex flex-wrap gap-1">
        <a href={backstageHref({ range })} aria-current={source === undefined ? "page" : undefined} className={linkClass}>
          All
        </a>
        {offered.map((s) => (
          <a
            key={s}
            href={backstageHref({ range, source: s })}
            aria-current={s === source ? "page" : undefined}
            className={linkClass}
          >
            {s}
          </a>
        ))}
      </nav>
    </div>
  );
};

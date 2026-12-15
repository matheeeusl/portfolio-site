import type { RangeKey } from "@/lib/backstage/parseRange";
import type { BackstageView } from "./backstageHref";
import { backstageHref } from "./backstageHref";

const ranges: { key: RangeKey; label: string }[] = [
  { key: "7d", label: "7 days" },
  { key: "30d", label: "30 days" },
  { key: "90d", label: "90 days" },
];

interface FiltersProps {
  range: RangeKey;
  source?: string;
  view: BackstageView;
}

/** The range links, and the Source filter as a chip that removes it. */
export const Filters = ({ range, source, view }: FiltersProps) => (
  <div className="flex flex-wrap items-center gap-2">
    <nav aria-label="Range" className="flex gap-1 rounded-lg bg-gray-100 p-1 dark:bg-slate-900">
      {ranges.map((r) => (
        <a
          key={r.key}
          data-range={r.key}
          href={backstageHref({ range: r.key, source, view })}
          aria-current={r.key === range ? "page" : undefined}
          className="rounded-md px-2.5 py-1 text-sm text-gray-600 hover:text-gray-900 aria-[current=page]:bg-white aria-[current=page]:text-gray-900 aria-[current=page]:shadow-sm dark:text-slate-400 dark:hover:text-slate-100 dark:aria-[current=page]:bg-slate-700 dark:aria-[current=page]:text-slate-100"
        >
          {r.label}
        </a>
      ))}
    </nav>
    {source !== undefined && (
      <a
        href={backstageHref({ range, view })}
        aria-label={`Source: ${source}, remove filter`}
        className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/40 bg-blue-500/10 px-3 py-1 text-sm text-blue-700 hover:bg-blue-500/20 dark:text-blue-300"
      >
        Source: <strong>{source}</strong> <span aria-hidden="true">✕</span>
      </a>
    )}
  </div>
);

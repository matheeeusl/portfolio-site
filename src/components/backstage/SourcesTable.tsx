import type { Site } from "@/types";
import type { RangeKey } from "@/lib/backstage/parseRange";
import type { SourceCount } from "@/lib/backstage/readDashboard";
import type { BackstageView } from "./backstageHref";
import { backstageHref } from "./backstageHref";
import { SourceName } from "./SourceName";
import { engagedText, muted, nothing } from "./styles";

interface SourcesTableProps {
  site: Site;
  sources: SourceCount[];
  range: RangeKey;
  /** The Source the page is filtered by, if any. */
  source?: string;
  view: BackstageView;
}

/** Visits and Engaged Visits per Source; a Source's name filters the page by it, or clears the filter. */
export const SourcesTable = ({ site, sources, range, source, view }: SourcesTableProps) => {
  if (sources.length === 0) return <p className={`text-sm ${muted}`}>{nothing}</p>;

  return (
    <table className="w-full text-sm">
      <thead>
        <tr className={`text-left text-xs tracking-wide uppercase ${muted}`}>
          <th scope="col" className="pb-2 font-medium">Source</th>
          <th scope="col" className="pb-2 text-right font-medium">Visits</th>
          <th scope="col" className="pb-2 text-right font-medium">Engaged</th>
        </tr>
      </thead>
      <tbody>
        {sources.map((s) => {
          const active = s.source === source;
          return (
            <tr
              key={s.source}
              className={`border-t border-gray-100 dark:border-slate-800/70 ${active ? "bg-blue-500/10" : "hover:bg-gray-50 dark:hover:bg-slate-900"}`}
            >
              <td className="py-1.5">
                <a
                  href={backstageHref({ site, range, source: active ? undefined : s.source, view })}
                  aria-current={active ? "true" : undefined}
                  className="block hover:underline"
                >
                  <SourceName source={s.source} />
                </a>
              </td>
              <td className="py-1.5 text-right tabular-nums">{s.visits}</td>
              <td className={`py-1.5 text-right tabular-nums ${s.engaged > 0 ? engagedText : muted}`}>
                {s.engaged} <span className={`text-xs ${muted}`}>({Math.round((s.engaged / s.visits) * 100)}%)</span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

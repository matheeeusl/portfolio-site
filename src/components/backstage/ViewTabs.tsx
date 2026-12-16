import type { Site } from "@/types";
import type { RangeKey } from "@/lib/backstage/parseRange";
import type { BackstageView } from "./backstageHref";
import { backstageHref } from "./backstageHref";

interface ViewTabsProps {
  site: Site;
  range: RangeKey;
  source?: string;
  view: BackstageView;
  /** The range's Visits, for the tab's label. */
  visits: number;
}

/** Breakdown and Visits, as links: the open one is in the URL. */
export const ViewTabs = ({ site, range, source, view, visits }: ViewTabsProps) => {
  const tabs: { key: BackstageView; label: string }[] = [
    { key: "breakdown", label: "Breakdown" },
    { key: "visits", label: `Visits (${visits})` },
  ];
  return (
    <nav aria-label="View" className="flex gap-6 border-b border-gray-200 dark:border-slate-800">
      {tabs.map((t) => (
        <a
          key={t.key}
          href={backstageHref({ site, range, source, view: t.key })}
          aria-current={t.key === view ? "page" : undefined}
          className="-mb-px border-b-2 border-transparent pb-2 text-sm text-gray-500 hover:text-gray-900 aria-[current=page]:border-blue-500 aria-[current=page]:font-medium aria-[current=page]:text-gray-900 dark:text-slate-400 dark:hover:text-slate-100 dark:aria-[current=page]:border-blue-400 dark:aria-[current=page]:text-slate-100"
        >
          {t.label}
        </a>
      ))}
    </nav>
  );
};

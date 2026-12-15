import type { ReactNode } from "react";
import type { RangeKey } from "@/lib/backstage/parseRange";
import type { ClickGroup, Dashboard as DashboardData } from "@/lib/backstage/readDashboard";
import type { VisitSummary } from "@/lib/backstage/readVisits";
import { BarList } from "./BarList";
import { DayBars } from "./DayBars";
import { Filters } from "./Filters";
import { VisitList } from "./VisitList";

const groupNames: Record<ClickGroup, string> = {
  section: "Sections",
  project: "Projects",
  contact: "Contact",
  resume: "Resume",
};

interface DashboardProps {
  data: DashboardData;
  visits: VisitSummary[];
  range: RangeKey;
  source?: string;
}

const Panel = ({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) => {
  const id = `panel-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section aria-labelledby={id} className={`rounded-xl border border-gray-200 p-5 dark:border-slate-800 ${className}`}>
      <h2 id={id} className="mb-4 text-sm font-semibold tracking-wide text-gray-500 uppercase dark:text-slate-400">
        {title}
      </h2>
      {children}
    </section>
  );
};

/** Everything Backstage shows for a range, and optionally one Source's Visits. */
export const Dashboard = ({ data, visits, range, source }: DashboardProps) => {
  const visitsPerSource = data.sources.map((s) => ({ key: s.source, count: s.visits }));
  const clickingPerSource = data.sources
    .filter((s) => s.visitsWithClick > 0)
    .map((s) => ({ key: s.source, count: s.visitsWithClick }))
    .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));

  return (
    <div className="space-y-6">
      <Filters range={range} source={source} sources={data.sources.map((s) => s.source)} />

      <Panel title="Page Views per day">
        <DayBars days={data.pageViewsPerDay} />
      </Panel>

      <div className="grid gap-6 md:grid-cols-2">
        <Panel title="Locales">
          <BarList label="Page Views per locale" items={data.pageViewsPerLocale} />
        </Panel>
        <Panel title="Device Classes">
          <BarList label="Page Views per Device Class" items={data.pageViewsPerDeviceClass} />
        </Panel>
      </div>

      <Panel title="Sources">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="mb-2 text-sm font-medium">Visits</h3>
            <BarList label="Visits per Source" items={visitsPerSource} />
          </div>
          <div>
            <h3 className="mb-2 text-sm font-medium">Visits with a Click</h3>
            <BarList
              label="Visits with a Click per Source"
              items={clickingPerSource}
              scaleTo={Math.max(0, ...visitsPerSource.map((s) => s.count))}
            />
          </div>
        </div>
      </Panel>

      <Panel title="Clicks">
        {data.clicks.length === 0 ? (
          <BarList label="Clicks" items={[]} />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {data.clicks.map(({ group, targets }) => (
              <div key={group}>
                <h3 className="mb-2 text-sm font-medium">{groupNames[group]}</h3>
                <BarList
                  label={groupNames[group]}
                  items={targets}
                  labelOf={(key) => key.slice(group.length + 1)}
                />
              </div>
            ))}
          </div>
        )}
      </Panel>

      <Panel title="Bot Views">
        <p className="text-2xl font-semibold tabular-nums">{data.botViews}</p>
        <p className="text-sm text-gray-500 dark:text-slate-400">Page loads by known bots, not counted above.</p>
      </Panel>

      <Panel title={source === undefined ? "Latest Visits" : `Visits from ${source}`}>
        <VisitList visits={visits} />
      </Panel>
    </div>
  );
};

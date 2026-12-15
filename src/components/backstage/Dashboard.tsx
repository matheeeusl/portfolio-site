import type { ReactNode } from "react";
import { brasiliaDay } from "@/lib/backstage/backstageTime";
import type { RangeKey } from "@/lib/backstage/parseRange";
import type { Dashboard as DashboardData } from "@/lib/backstage/readDashboard";
import type { VisitSummary } from "@/lib/backstage/readVisits";
import type { BackstageView } from "./backstageHref";
import { ClicksTable } from "./ClicksTable";
import { DayBars } from "./DayBars";
import { Filters } from "./Filters";
import { Headline } from "./Headline";
import { SmallPrint } from "./SmallPrint";
import { SourcesTable } from "./SourcesTable";
import { VisitList } from "./VisitList";
import { ViewTabs } from "./ViewTabs";
import { muted } from "./styles";

interface DashboardProps {
  data: DashboardData;
  visits: VisitSummary[];
  range: RangeKey;
  source?: string;
  view: BackstageView;
  now: Date;
}

const Region = ({ title, children }: { title: string; children: ReactNode }) => {
  const id = `region-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className={`mb-3 text-xs font-semibold tracking-wider uppercase ${muted}`}>
        {title}
      </h2>
      {children}
    </section>
  );
};

/** Everything Backstage shows for a range: the headline, then the Breakdown or the Visits. */
export const Dashboard = ({ data, visits, range, source, view, now }: DashboardProps) => {
  const total = data.visitsPerDay.reduce((sum, d) => sum + d.visits, 0);
  const engaged = data.visitsPerDay.reduce((sum, d) => sum + d.engaged, 0);

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-2xl bg-gray-50 p-6 dark:bg-slate-900/60">
        <Headline visits={total} engaged={engaged} lastVisitAt={data.lastVisitAt} range={range} source={source} now={now} />
        <Filters range={range} source={source} view={view} />
      </div>

      <ViewTabs range={range} source={source} view={view} visits={total} />

      {view === "visits" ? (
        <VisitList visits={visits} total={total} now={now} />
      ) : (
        <div className="space-y-10">
          <Region title="Visits per day">
            <DayBars days={data.visitsPerDay} today={brasiliaDay(now)} />
          </Region>
          <div className="grid gap-8 md:grid-cols-2">
            <Region title="Sources">
              <SourcesTable sources={data.sources} range={range} source={source} view={view} />
            </Region>
            <Region title="Clicks">
              <ClicksTable clicks={data.clicks} />
            </Region>
          </div>
          <SmallPrint locales={data.pageViewsPerLocale} deviceClasses={data.visitsPerDeviceClass} botViews={data.botViews} />
        </div>
      )}
    </div>
  );
};

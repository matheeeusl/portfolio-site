import { brasiliaDay, clockTime, dayHeading, fullTime } from "@/lib/backstage/backstageTime";
import { isEngagedClick } from "@/lib/backstage/isEngagedClick";
import type { VisitEvent, VisitSummary } from "@/lib/backstage/readVisits";
import { clickTargetLabel } from "./clickTargetLabel";
import { sourceText } from "./SourceName";
import { engagedText, muted, nothing } from "./styles";

/** Time since the Visit started, as `+m:ss`. */
function offset(from: Date, to: Date): string {
  const seconds = Math.max(0, Math.round((to.getTime() - from.getTime()) / 1000));
  return `+${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

const isEngaged = (visit: VisitSummary) => visit.events.some((e) => e.kind === "click" && isEngagedClick(e.target));

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** `2 Page Views, 1 section Click`, for a folded Visit. */
function contents(visit: VisitSummary): string {
  const pageViews = visit.events.filter((e) => e.kind === "page-view").length;
  const clicks = visit.events.length - pageViews;
  return clicks === 0 ? plural(pageViews, "Page View") : `${plural(pageViews, "Page View")}, ${plural(clicks, "section Click")}`;
}

const Timeline = ({ visit }: { visit: VisitSummary }) => (
  <ol className="mt-2 space-y-0.5">
    {visit.events.map((event: VisitEvent, i) => {
      const acted = event.kind === "click" && isEngagedClick(event.target);
      return (
        <li key={i} className="flex gap-3 text-sm">
          <span className={`w-12 shrink-0 text-right font-mono text-xs leading-5 tabular-nums ${muted}`}>
            {offset(visit.startedAt, event.at)}
          </span>
          <span className={acted ? `font-medium ${engagedText}` : "text-gray-600 dark:text-slate-300"}>
            {event.kind === "page-view" ? `Viewed ${event.locale}` : `Clicked ${clickTargetLabel(event.target)}`}
          </span>
        </li>
      );
    })}
  </ol>
);

const VisitHeading = ({ visit }: { visit: VisitSummary }) => (
  <h4 className="text-sm">
    <span title={fullTime(visit.startedAt)} className="font-mono text-xs tabular-nums">
      {clockTime(visit.startedAt)}
    </span>
    <span className={muted}>
      {" · "}
      {sourceText(visit.source)} · {visit.deviceClass}
    </span>
  </h4>
);

/** One Visit: an Engaged one open and highlighted, any other folded into one line. */
const VisitItem = ({ visit }: { visit: VisitSummary }) =>
  isEngaged(visit) ? (
    <article className="rounded-lg border border-l-4 border-emerald-600/40 border-l-emerald-600 bg-emerald-600/5 p-3 dark:border-emerald-400/40 dark:border-l-emerald-400 dark:bg-emerald-400/5">
      <div className="flex items-center justify-between gap-2">
        <VisitHeading visit={visit} />
        <span className={`text-xs font-semibold tracking-wide uppercase ${engagedText}`}>Engaged</span>
      </div>
      <Timeline visit={visit} />
    </article>
  ) : (
    <article className="rounded-lg px-3 py-1.5 hover:bg-gray-50 dark:hover:bg-slate-900">
      <details className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2">
          <VisitHeading visit={visit} />
          <span className={`text-xs ${muted}`}>
            {contents(visit)}{" "}
            <span aria-hidden="true" className="inline-block transition group-open:rotate-90">
              ›
            </span>
          </span>
        </summary>
        <Timeline visit={visit} />
      </details>
    </article>
  );

interface VisitListProps {
  /** The newest Visits of the range, newest first. */
  visits: VisitSummary[];
  /** How many Visits the range had, to say when the list is capped. */
  total: number;
  now: Date;
}

/** The Visits under their Brasília day, newest first. */
export const VisitList = ({ visits, total, now }: VisitListProps) => {
  if (visits.length === 0) return <p className={`text-sm ${muted}`}>{nothing}</p>;

  const days = new Map<string, VisitSummary[]>();
  for (const visit of visits) {
    const day = brasiliaDay(visit.startedAt);
    days.set(day, [...(days.get(day) ?? []), visit]);
  }

  return (
    <div className="space-y-6">
      {[...days].map(([day, onDay]) => {
        const engaged = onDay.filter(isEngaged).length;
        const id = `day-${day}`;
        return (
          <section key={day} aria-labelledby={id} className="grid gap-3 md:grid-cols-[8rem_minmax(0,1fr)]">
            <div className="md:pt-1.5">
              <h3 id={id} className="text-sm font-semibold">
                {dayHeading(day, now)}
              </h3>
              <p className={`text-xs ${muted}`}>
                {plural(onDay.length, "Visit")}
                {engaged > 0 && <span className={engagedText}> · {engaged} Engaged</span>}
              </p>
            </div>
            <div className="space-y-1.5 border-l border-gray-200 pl-4 dark:border-slate-800">
              {onDay.map((visit) => (
                <VisitItem key={visit.id} visit={visit} />
              ))}
            </div>
          </section>
        );
      })}
      {total > visits.length && (
        <p className={`text-center text-xs ${muted}`}>
          Newest {visits.length} of {total} Visits
        </p>
      )}
    </div>
  );
};

import type { VisitEvent, VisitSummary } from "@/lib/backstage/readVisits";

/** `YYYY-MM-DD HH:MM UTC`. Backstage shows UTC, like the day boundaries. */
function utcMinute(date: Date): string {
  return `${date.toISOString().slice(0, 16).replace("T", " ")} UTC`;
}

/** Time since the Visit started, as `+m:ss`. */
function offset(from: Date, to: Date): string {
  const seconds = Math.max(0, Math.round((to.getTime() - from.getTime()) / 1000));
  return `+${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function describe(event: VisitEvent): string {
  return event.kind === "page-view" ? `Viewed ${event.locale}` : `Clicked ${event.target}`;
}

/** The Visits, newest first, each with what happened in it. */
export const VisitList = ({ visits }: { visits: VisitSummary[] }) => {
  if (visits.length === 0) {
    return <p className="text-sm text-gray-500 dark:text-slate-400">No Visits in this range.</p>;
  }

  return (
    <div className="space-y-4">
      {visits.map((visit) => (
        <article key={visit.id} className="rounded-lg border border-gray-200 p-4 dark:border-slate-800">
          <h3 className="text-sm font-semibold">
            {utcMinute(visit.startedAt)} · {visit.source} · {visit.deviceClass}
          </h3>
          <ol className="mt-2 space-y-1">
            {visit.events.map((event, i) => (
              <li key={i} className="flex gap-3 text-sm">
                <span className="w-14 shrink-0 text-right font-mono tabular-nums text-gray-500 dark:text-slate-400">
                  {offset(visit.startedAt, event.at)}
                </span>
                <span className={event.kind === "click" ? "font-medium" : "text-gray-600 dark:text-slate-300"}>
                  {describe(event)}
                </span>
              </li>
            ))}
          </ol>
        </article>
      ))}
    </div>
  );
};

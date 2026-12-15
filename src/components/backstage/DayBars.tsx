import type { DayCount } from "@/lib/backstage/readDashboard";
import { engagedBg, muted, nothing, visitBg } from "./styles";

interface DayBarsProps {
  /** One entry per Brasília day, in order. */
  days: DayCount[];
  /** Today's Brasília day, `YYYY-MM-DD`, to label it. */
  today: string;
}

/** `Mon` for a `YYYY-MM-DD` day. */
function weekday(day: string): string {
  return new Date(`${day}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" });
}

/**
 * Visits per day as columns, the Engaged ones at the bottom of each. On a
 * week each column's number and weekday are written out; on longer ranges the
 * number is on hover. Every day is in a table for screen readers.
 */
export const DayBars = ({ days, today }: DayBarsProps) => {
  const busiest = Math.max(0, ...days.map((d) => d.visits));
  if (busiest === 0) return <p className={`text-sm ${muted}`}>{nothing}</p>;

  const written = days.length <= 7;

  return (
    <figure>
      <div className="flex h-44 items-end gap-1 border-b border-gray-200 dark:border-slate-800" aria-hidden="true">
        {days.map((d) => (
          <div
            key={d.day}
            data-testid="day-column"
            title={`${d.day}: ${d.visits} Visits, ${d.engaged} Engaged`}
            className="flex h-full min-w-0 flex-1 flex-col items-center justify-end hover:opacity-80"
          >
            {written && <span className="mb-1 text-xs tabular-nums text-gray-600 dark:text-slate-300">{d.visits}</span>}
            <div
              data-testid="day-bar"
              className={`flex w-full ${written ? "max-w-12" : "max-w-5"} flex-col-reverse overflow-hidden rounded-t`}
              style={{ height: `${(d.visits / busiest) * 100}%` }}
            >
              <div
                data-testid="engaged-part"
                className={engagedBg}
                style={{ height: `${d.visits === 0 ? 0 : (d.engaged / d.visits) * 100}%` }}
              />
              <div className={`flex-1 ${visitBg}`} />
            </div>
          </div>
        ))}
      </div>
      <div className={`mt-1 flex text-xs ${muted}`} aria-hidden="true">
        {written ? (
          days.map((d) => (
            <span key={d.day} data-testid="day-label" className="flex-1 text-center">
              {d.day === today ? "today" : weekday(d.day)}
            </span>
          ))
        ) : (
          <>
            <span className="flex-1">{days[0].day}</span>
            <span>today</span>
          </>
        )}
      </div>
      <figcaption className={`mt-3 flex gap-4 text-xs ${muted}`} aria-hidden="true">
        <span className="flex items-center gap-1.5">
          <span className={`size-2.5 rounded-sm ${visitBg}`} /> Visits
        </span>
        <span className="flex items-center gap-1.5">
          <span className={`size-2.5 rounded-sm ${engagedBg}`} /> Engaged Visits
        </span>
      </figcaption>
      <table className="sr-only">
        <caption>Visits per day</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Visits</th>
            <th scope="col">Engaged</th>
          </tr>
        </thead>
        <tbody>
          {days.map((d) => (
            <tr key={d.day}>
              <td>{d.day}</td>
              <td>{d.visits}</td>
              <td>{d.engaged}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
};

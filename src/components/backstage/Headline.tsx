import { friendlyTime, fullTime } from "@/lib/backstage/backstageTime";
import type { RangeKey } from "@/lib/backstage/parseRange";
import { engagedText, muted, visitText } from "./styles";

const rangeLabel: Record<RangeKey, string> = { "7d": "last 7 days", "30d": "last 30 days", "90d": "last 90 days" };

interface HeadlineProps {
  visits: number;
  engaged: number;
  lastVisitAt: Date | null;
  range: RangeKey;
  source?: string;
  now: Date;
}

const When = ({ date, now }: { date: Date; now: Date }) => (
  <span title={fullTime(date)} className={visitText}>
    {friendlyTime(date, now)}
  </span>
);

/** The five-second answer: when the last Visit was, and how many Visits and Engaged Visits the range had. */
export const Headline = ({ visits, engaged, lastVisitAt, range, source, now }: HeadlineProps) => {
  if (lastVisitAt === null) {
    return (
      <p data-testid="headline" className="text-3xl font-semibold tracking-tight">
        No Visits yet
      </p>
    );
  }

  if (visits === 0) {
    return (
      <p data-testid="headline" className="text-3xl font-semibold tracking-tight">
        No Visits in the {rangeLabel[range]}
        <span className={`font-normal ${muted}`}>
          {" · "}Last Visit <When date={lastVisitAt} now={now} />
        </span>
      </p>
    );
  }

  return (
    <div>
      <p data-testid="headline" className="text-3xl font-semibold tracking-tight md:text-4xl">
        Last Visit <When date={lastVisitAt} now={now} />
        <span className={muted}> · </span>
        <span className="tabular-nums">{visits}</span> {visits === 1 ? "Visit" : "Visits"}
        <span className={muted}> · </span>
        <span className={engagedText}>
          <span className="tabular-nums">{engaged}</span> Engaged
        </span>
      </p>
      <p className={`mt-1 text-sm ${muted}`}>{source === undefined ? rangeLabel[range] : `${rangeLabel[range]}, from ${source}`}</p>
    </div>
  );
};

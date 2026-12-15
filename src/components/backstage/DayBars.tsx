interface DayBarsProps {
  /** One entry per UTC day, `YYYY-MM-DD`, in order. */
  days: { day: string; count: number }[];
}

/**
 * Page Views per day as columns from one baseline. Only the total, the
 * busiest day and the first and last dates are written out; each column's
 * count is on hover, and every day is in a table for screen readers.
 */
export const DayBars = ({ days }: DayBarsProps) => {
  const total = days.reduce((sum, d) => sum + d.count, 0);
  if (total === 0) {
    return <p className="text-sm text-gray-500 dark:text-slate-400">No Page Views in this range.</p>;
  }

  const busiest = days.reduce((top, d) => (d.count > top.count ? d : top));

  return (
    <figure>
      <figcaption className="mb-3 flex flex-wrap items-baseline justify-between gap-2" aria-hidden="true">
        <span className="text-2xl font-semibold tabular-nums">{total} Page Views</span>
        <span className="text-sm text-gray-500 dark:text-slate-400">
          Busiest day: {busiest.day}, {busiest.count}
        </span>
      </figcaption>
      <div className="flex h-32 items-end gap-0.5 border-b border-gray-200 dark:border-slate-800" aria-hidden="true">
        {days.map((d) => (
          <div key={d.day} className="flex h-full min-w-0 flex-1 items-end justify-center">
            <div
              data-testid="day-bar"
              title={`${d.day}: ${d.count}`}
              className="w-full max-w-6 rounded-t bg-blue-500 hover:bg-blue-600 dark:bg-blue-400 dark:hover:bg-blue-300"
              style={{ height: `${(d.count / busiest.count) * 100}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-gray-500 dark:text-slate-400" aria-hidden="true">
        <span>{days[0].day}</span>
        <span>{days[days.length - 1].day}</span>
      </div>
      <table className="sr-only">
        <caption>Page Views per day</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Page Views</th>
          </tr>
        </thead>
        <tbody>
          {days.map((d) => (
            <tr key={d.day}>
              <td>{d.day}</td>
              <td>{d.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
};

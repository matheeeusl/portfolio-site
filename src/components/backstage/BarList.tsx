import type { Count } from "@/lib/backstage/readDashboard";

interface BarListProps {
  /** What the list counts; names the list for screen readers. */
  label: string;
  items: Count[];
  /** How to show a key; the key itself by default. */
  labelOf?: (key: string) => string;
  /** The count a full bar stands for; the largest item's by default. */
  scaleTo?: number;
}

/** Counts as horizontal bars, scaled to the largest (or `scaleTo`), with the number beside it. */
export const BarList = ({ label, items, labelOf = (key) => key, scaleTo }: BarListProps) => {
  if (items.length === 0) {
    return <p className="text-sm text-gray-500 dark:text-slate-400">Nothing in this range.</p>;
  }

  const max = scaleTo ?? Math.max(...items.map((item) => item.count));

  return (
    <ul aria-label={label} className="space-y-2">
      {items.map((item) => (
        <li key={item.key} className="grid grid-cols-[minmax(0,10rem)_1fr_auto] items-center gap-3 text-sm">
          <span className="truncate text-gray-700 dark:text-slate-300" title={labelOf(item.key)}>
            {labelOf(item.key)}
          </span>
          <span className="h-2.5" aria-hidden="true">
            <span
              data-testid="bar"
              className="block h-full rounded-r bg-blue-500 dark:bg-blue-400"
              style={{ width: `${(item.count / max) * 100}%` }}
            />
          </span>
          <span className="text-right font-mono tabular-nums text-gray-900 dark:text-slate-100">{item.count}</span>
        </li>
      ))}
    </ul>
  );
};

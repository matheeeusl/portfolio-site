import type { ClickGroup, Count } from "@/lib/backstage/readDashboard";
import { clickTargetLabel } from "./clickTargetLabel";
import { engagedText, muted, nothing } from "./styles";

const groupNames: Record<ClickGroup, string> = {
  project: "Projects",
  contact: "Contact",
  site: "Other Site",
  resume: "Resume",
  section: "Section links",
};

const Targets = ({ targets, engaged }: { targets: Count[]; engaged: boolean }) => (
  <ul className="space-y-1">
    {targets.map((t) => (
      <li key={t.key} className="flex justify-between gap-3">
        <span className="truncate">{clickTargetLabel(t.key)}</span>
        <span className={`tabular-nums ${engaged ? engagedText : muted}`}>{t.count}</span>
      </li>
    ))}
  </ul>
);

/** Clicks per Click Target by group, each with its total; section links folded away. */
export const ClicksTable = ({ clicks }: { clicks: { group: ClickGroup; targets: Count[] }[] }) => {
  if (clicks.length === 0) return <p className={`text-sm ${muted}`}>{nothing}</p>;

  return (
    <div className="space-y-4 text-sm">
      {clicks.map(({ group, targets }) => {
        const title = `${groupNames[group]} · ${targets.reduce((sum, t) => sum + t.count, 0)}`;
        const heading = `text-xs tracking-wide uppercase ${muted}`;
        return group === "section" ? (
          <details key={group} className="border-t border-gray-100 pt-2 dark:border-slate-800/70">
            <summary className={`cursor-pointer ${heading}`}>{title}</summary>
            <div className="mt-2">
              <Targets targets={targets} engaged={false} />
            </div>
          </details>
        ) : (
          <div key={group}>
            <h3 className={`mb-1 ${heading}`}>{title}</h3>
            <Targets targets={targets} engaged />
          </div>
        );
      })}
    </div>
  );
};

import type { Count } from "@/lib/backstage/readDashboard";
import { muted } from "./styles";

interface SmallPrintProps {
  locales: Count[];
  deviceClasses: Count[];
  botViews: number;
}

/** `pt-BR 41 (62%) · en 25 (38%)` */
function shares(counts: Count[]): string {
  const total = counts.reduce((sum, c) => sum + c.count, 0);
  return counts.map((c) => `${c.key} ${c.count} (${Math.round((c.count / total) * 100)}%)`).join(" · ");
}

/** Locales, Device Classes and Bot Views in one line; Bot Views have no Site, so they cover the domain. */
export const SmallPrint = ({ locales, deviceClasses, botViews }: SmallPrintProps) => {
  const parts = [
    locales.length > 0 ? `Page Views: ${shares(locales)}` : null,
    deviceClasses.length > 0 ? `Visits: ${shares(deviceClasses)}` : null,
    `${botViews} Bot Views on the whole domain (both Sites), not counted`,
  ].filter((p) => p !== null);

  return (
    <p data-testid="small-print" className={`text-xs leading-relaxed ${muted}`}>
      {parts.join(" | ")}
    </p>
  );
};

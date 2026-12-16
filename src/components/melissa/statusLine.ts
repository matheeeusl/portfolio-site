import type { MelissaLocale } from "@/types";
import type { MelissaStatus } from "@/data/melissa";
import { getDictionary } from "@/i18n/getDictionary";

/** "March 2027" from "2027-03", in the page's language. */
function formatMonth(month: string, locale: MelissaLocale): string {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, monthNumber - 1, 1)));
}

/** Her status as the hero's Status line says it. Unknown details are left out. */
export function statusLine(
  status: MelissaStatus,
  locale: MelissaLocale,
): string {
  const text = getDictionary("melissa", locale).status;
  switch (status.kind) {
    case "available":
      return text.available;
    case "checkedOut":
      return status.place
        ? text.checkedOutAt.replace("{place}", status.place)
        : text.checkedOut;
    case "onHold":
      return status.returnMonth
        ? text.onHoldUntil.replace(
            "{date}",
            formatMonth(status.returnMonth, locale),
          )
        : text.onHold;
  }
}

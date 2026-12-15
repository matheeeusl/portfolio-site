/**
 * Backstage shows every time, and counts every day, in the Owner's time zone.
 * Fixed rather than taken from the browser, so the numbers don't change with
 * where the page is opened. The IANA zone, not a fixed −03:00, so it stays
 * right if Brazil brings daylight saving time back.
 */
export const backstageTimeZone = "America/Sao_Paulo";

const minuteMs = 60 * 1000;
const hourMs = 60 * minuteMs;
const dayMs = 24 * hourMs;

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: backstageTimeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  weekday: "short",
  hourCycle: "h23",
});

interface Parts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: string;
}

function partsOf(date: Date): Parts {
  const p = Object.fromEntries(formatter.formatToParts(date).map((x) => [x.type, x.value]));
  return {
    year: Number(p.year),
    month: Number(p.month),
    day: Number(p.day),
    hour: Number(p.hour),
    minute: Number(p.minute),
    second: Number(p.second),
    weekday: p.weekday,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** The Brasília day a moment falls on, as `YYYY-MM-DD`. */
export function brasiliaDay(date: Date): string {
  const p = partsOf(date);
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`;
}

/** How far Brasília's wall clock is from UTC at a moment, in ms (negative: behind). */
function offsetAt(time: number): number {
  const p = partsOf(new Date(time));
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(time / 1000) * 1000;
}

/** Brasília midnight at the start of a `YYYY-MM-DD` day. */
export function startOfBrasiliaDay(day: string): Date {
  const [y, m, d] = day.split("-").map(Number);
  const wall = Date.UTC(y, m - 1, d);
  const guess = wall - offsetAt(wall);
  return new Date(wall - offsetAt(guess));
}

/** The `YYYY-MM-DD` day `n` days after (or, negative, before) `day`. Steps land at noon, so a DST change can't skip a day. */
export function addDays(day: string, n: number): string {
  return brasiliaDay(new Date(startOfBrasiliaDay(day).getTime() + n * dayMs + 12 * hourMs));
}

/** `HH:MM` in Brasília. */
export function clockTime(date: Date): string {
  const p = partsOf(date);
  return `${pad(p.hour)}:${pad(p.minute)}`;
}

/** `Mon, 14 Dec 2026 21:40 (Brasília)`, for hover. */
export function fullTime(date: Date): string {
  const p = partsOf(date);
  return `${p.weekday}, ${p.day} ${months[p.month - 1]} ${p.year} ${clockTime(date)} (Brasília)`;
}

/** `Mon, 14 Dec`, plus the year when it isn't the year of `now`. */
function dateLabel(date: Date, now: Date): string {
  const p = partsOf(date);
  const label = `${p.weekday}, ${p.day} ${months[p.month - 1]}`;
  return p.year === partsOf(now).year ? label : `${label} ${p.year}`;
}

/**
 * When something happened, the way the Owner reads it: `just now`,
 * `5 min ago`, `3 h ago`, `today 03:30`, `yesterday 23:50`, `Fri 12:00`,
 * then `Mon, 30 Nov 21:40` (the year only when it isn't this one).
 */
export function friendlyTime(date: Date, now: Date): string {
  const elapsed = now.getTime() - date.getTime();
  if (elapsed < minuteMs) return "just now";
  if (elapsed < hourMs) return `${Math.floor(elapsed / minuteMs)} min ago`;
  if (elapsed < 12 * hourMs) return `${Math.floor(elapsed / hourMs)} h ago`;

  const day = brasiliaDay(date);
  const today = brasiliaDay(now);
  if (day === today) return `today ${clockTime(date)}`;
  if (day === addDays(today, -1)) return `yesterday ${clockTime(date)}`;
  if (elapsed < 6 * dayMs) return `${partsOf(date).weekday} ${clockTime(date)}`;
  return `${dateLabel(date, now)} ${clockTime(date)}`;
}

/** A heading for a `YYYY-MM-DD` day: `Today`, `Yesterday` or `Thu, 10 Dec`. */
export function dayHeading(day: string, now: Date): string {
  const today = brasiliaDay(now);
  if (day === today) return "Today";
  if (day === addDays(today, -1)) return "Yesterday";
  return dateLabel(new Date(startOfBrasiliaDay(day).getTime() + 12 * hourMs), now);
}

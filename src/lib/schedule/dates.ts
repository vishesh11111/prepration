/** Date helpers working on local calendar dates as "YYYY-MM-DD" strings (timezone-free arithmetic). */

const DAY_MS = 86_400_000;

export function parseDate(d: string): Date {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(Date.UTC(y!, m! - 1, day!));
}

export function fmtDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function addDays(d: string, n: number): string {
  return fmtDate(new Date(parseDate(d).getTime() + n * DAY_MS));
}

/** Adds calendar months, clamping the day (Jan 31 + 1 month = Feb 28/29). */
export function addMonths(d: string, n: number): string {
  const p = parseDate(d);
  const y = p.getUTCFullYear();
  const m = p.getUTCMonth() + n;
  const day = p.getUTCDate();
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return fmtDate(new Date(Date.UTC(y, m, Math.min(day, last))));
}

export function diffDays(a: string, b: string): number {
  return Math.round((parseDate(a).getTime() - parseDate(b).getTime()) / DAY_MS);
}

export function weekday(d: string): number {
  return parseDate(d).getUTCDay();
}

export function isValidDate(d: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(d) && fmtDate(parseDate(d)) === d;
}

/** Today's date in an IANA timezone, e.g. Asia/Kolkata. */
export function todayIn(timeZone: string, now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function isValidTimeZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export function parseHHMM(t: string): number {
  const m = /^(\d{1,2}):(\d{2})$/.exec(t);
  if (!m) throw new Error(`Invalid time ${t}`);
  return Number(m[1]) * 60 + Number(m[2]);
}

export function fmtHHMM(totalMinutes: number): string {
  const dayOffset = Math.floor(totalMinutes / 1440);
  const mins = ((totalMinutes % 1440) + 1440) % 1440;
  const s = `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
  return dayOffset > 0 ? `${s} (+${dayOffset}d)` : s;
}

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function prettyDate(d: string): string {
  const p = parseDate(d);
  return p.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

/** UTC instant at which `date` begins in the given IANA timezone. */
export function zonedMidnightUtc(date: string, timeZone: string): Date {
  const guess = new Date(`${date}T00:00:00Z`);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(guess);
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  const asUtc = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"), g("second"));
  return new Date(guess.getTime() - (asUtc - guess.getTime()));
}

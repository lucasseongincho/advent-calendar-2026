// All date logic uses the visitor's local time and compares calendar days
// (local midnight), never raw timestamps, so there are no off-by-one errors
// around midnight or daylight-saving changes.

const DECEMBER = 11; // Date#getMonth() is zero-based
const MS_PER_DAY = 86_400_000;

/** A local calendar day, independent of the time of day. */
export type LocalDay = { year: number; month: number; date: number };

export function toLocalDay(now: Date): LocalDay {
  return { year: now.getFullYear(), month: now.getMonth(), date: now.getDate() };
}

/** Stable string form ("2026-11-30") so it can serve as a React snapshot. */
export function localDayKey(now: Date): string {
  const { year, month, date } = toLocalDay(now);
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(date).padStart(2, "0")}`;
}

/** True for a real calendar date written as "YYYY-MM-DD". */
export function isLocalDayKey(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [year, month, date] = match.slice(1).map(Number);
  const d = new Date(Date.UTC(year, month - 1, date));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === date;
}

/** Moves a "YYYY-MM-DD" key by whole days. */
export function shiftLocalDayKey(key: string, days: number): string {
  const { year, month, date } = parseLocalDayKey(key);
  const d = new Date(Date.UTC(year, month, date + days));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

export function parseLocalDayKey(key: string): LocalDay {
  const [year, month, date] = key.split("-").map(Number);
  return { year, month: month - 1, date };
}

/**
 * A door opens on its own day in December and stays open through Dec 31.
 * Any other month counts as "before this December" and stays locked.
 */
export function isDayUnlocked(day: number, today: LocalDay, testMode: boolean): boolean {
  if (testMode) return true;
  return today.month === DECEMBER && today.date >= day;
}

/**
 * Whole calendar days from today until Dec {day} of this year.
 * Uses UTC date arithmetic on the local calendar fields, so DST shifts
 * can't turn 24h into 23h or 25h.
 */
export function daysUntil(day: number, today: LocalDay): number {
  const target = Date.UTC(today.year, DECEMBER, day);
  const current = Date.UTC(today.year, today.month, today.date);
  return Math.max(0, Math.round((target - current) / MS_PER_DAY));
}

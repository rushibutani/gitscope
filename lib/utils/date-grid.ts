/**
 * Calendar arithmetic for the date picker. Dates are "YYYY-MM-DD" strings read
 * as UTC, so no time zone or daylight saving can move one to another day.
 */
const DAY_MS = 86_400_000;

const toTime = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const toIso = (time: number) => new Date(time).toISOString().slice(0, 10);

/** The "YYYY-MM" a date belongs to. */
export const monthOf = (iso: string) => iso.slice(0, 7);

export function addDays(iso: string, days: number) {
  return toIso(toTime(iso) + days * DAY_MS);
}

/** The same day in another month, or that month's last day if it is shorter. */
export function addMonths(iso: string, months: number) {
  const [year, month, day] = iso.split("-").map(Number);
  const last = new Date(Date.UTC(year, month + months, 0)).getUTCDate();
  return toIso(Date.UTC(year, month - 1 + months, Math.min(day, last)));
}

export function clampDay(iso: string, min: string, max: string) {
  if (iso < min) return min;
  return iso > max ? max : iso;
}

/**
 * A month as six Sunday-first weeks, with null outside the month. Always six,
 * so the picker keeps its height from one month to the next.
 */
export function monthWeeks(month: string): (string | null)[][] {
  const first = `${month}-01`;
  const offset = new Date(toTime(first)).getUTCDay();
  return Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => {
      const day = addDays(first, week * 7 + weekday - offset);
      return monthOf(day) === month ? day : null;
    })
  );
}

/** Where a key moves the focused day, or null for keys the grid doesn't use. */
export function dayForKey(key: string, iso: string, min: string, max: string) {
  const weekday = new Date(toTime(iso)).getUTCDay();
  const targets: Record<string, () => string> = {
    ArrowLeft: () => addDays(iso, -1),
    ArrowRight: () => addDays(iso, 1),
    ArrowUp: () => addDays(iso, -7),
    ArrowDown: () => addDays(iso, 7),
    Home: () => addDays(iso, -weekday),
    End: () => addDays(iso, 6 - weekday),
    PageUp: () => addMonths(iso, -1),
    PageDown: () => addMonths(iso, 1),
  };
  const target = targets[key];
  return target ? clampDay(target(), min, max) : null;
}

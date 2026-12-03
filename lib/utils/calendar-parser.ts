import type { ContributionCalendar, ContributionDay } from "../../types/github";

/** A year of cells, with slack for the partial weeks at either end. */
const MIN_DAYS = 300;
const MAX_DAYS = 378;
const DAY_MS = 86_400_000;

function attribute(tag: string, name: string) {
  return tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
}

function fail(reason: string): never {
  throw new Error(`Unreadable contribution calendar: ${reason}`);
}

function readTooltipCounts(html: string) {
  const counts = new Map<string, number>();
  for (const [, tag, text] of html.matchAll(
    /(<tool-tip\b[^>]*>)([^<]*)<\/tool-tip>/g
  )) {
    const cellId = attribute(tag, "for");
    const match = text.trim().match(/^(No|\d[\d,]*) contributions? on /);
    if (!cellId || !match) continue;
    counts.set(
      cellId,
      match[1] === "No" ? 0 : Number(match[1].replace(/,/g, ""))
    );
  }
  return counts;
}

function readDays(html: string): ContributionDay[] {
  const counts = readTooltipCounts(html);
  const days: ContributionDay[] = [];

  for (const [tag] of html.matchAll(/<td\b[^>]*\sdata-date="[^>]*>/g)) {
    const date = attribute(tag, "data-date") ?? "";
    const id = attribute(tag, "id") ?? "";
    const level = attribute(tag, "data-level") ?? "";
    const count = counts.get(id);

    if (!/^[0-4]$/.test(level)) fail(`no intensity level for ${date}`);
    // A missing or unfamiliar tooltip is unknown, never zero.
    if (count === undefined) fail(`no count for ${date}`);
    if ((count === 0) !== (level === "0")) {
      fail(`count and intensity disagree for ${date}`);
    }

    days.push({
      date,
      count,
      level: Number(level) as ContributionDay["level"],
    });
  }
  return days;
}

/** Dates must be real, unique and consecutive. Expects sorted days. */
function checkDates(days: ContributionDay[]) {
  if (days.length < MIN_DAYS || days.length > MAX_DAYS) {
    fail(`${days.length} days`);
  }
  let previous: number | undefined;
  for (const { date } of days) {
    const time = Date.parse(`${date}T00:00:00Z`);
    if (
      Number.isNaN(time) ||
      new Date(time).toISOString().slice(0, 10) !== date
    ) {
      fail(`invalid date ${date}`);
    }
    if (previous !== undefined && time - previous !== DAY_MS) {
      fail(`dates are not consecutive at ${date}`);
    }
    previous = time;
  }
}

/** Group sorted days into weeks starting on Sunday, in UTC. */
function toWeeks(days: ContributionDay[]) {
  const weeks: ContributionCalendar["weeks"] = [];
  for (const day of days) {
    const isSunday = new Date(`${day.date}T00:00:00Z`).getUTCDay() === 0;
    if (!weeks.length || isSunday) weeks.push({ contributionDays: [] });
    weeks[weeks.length - 1].contributionDays.push(day);
  }
  return weeks;
}

/**
 * Parse the calendar on a GitHub profile page. Throws when any part cannot be
 * trusted, so the caller can use the labelled fallback instead.
 */
export function parseContributionCalendar(html: string): ContributionCalendar {
  const days = readDays(html).sort((a, b) => a.date.localeCompare(b.date));
  checkDates(days);
  return {
    totalContributions: days.reduce((sum, day) => sum + day.count, 0),
    weeks: toWeeks(days),
    source: "github",
  };
}

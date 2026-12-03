import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { generateContributionCalendar } from "../lib/github-api.ts";
import {
  aggregateLanguageStats,
  calculateActivityMetrics,
  transformRepositories,
} from "../lib/transformers.ts";
import { activityWording } from "../lib/utils/activity-wording.ts";
import { languageNote } from "../lib/utils/coverage.ts";
import { formatDate } from "../lib/utils/formatting.ts";
import { pickHighlights } from "../lib/utils/highlights.ts";
import { sortRepositories } from "../lib/utils/repo-sort.ts";
import type { ContributionCalendar, GitHubRepository } from "../types/github";

// Run in a zone ahead of UTC, where local-time arithmetic used to lose a day.
process.env.TZ = "Asia/Kolkata";

const repo = (pushed_at: string) =>
  ({ pushed_at, fork: false, full_name: "u/r" }) as GitHubRepository;

const days = (calendar: ContributionCalendar) =>
  calendar.weeks.flatMap((week) => week.contributionDays);

describe("fallback calendar", () => {
  it("uses UTC days through today", async () => {
    const calendar = await generateContributionCalendar(
      [repo("2026-11-30T01:00:00Z"), repo("2026-11-29T23:30:00Z")],
      new Date("2026-11-30T12:00:00Z")
    );
    const all = days(calendar);
    assert.equal(all[0].date, "2025-11-30");
    assert.deepEqual(
      all.slice(-2).map((day) => [day.date, day.count]),
      [
        ["2026-11-29", 1],
        ["2026-11-30", 1],
      ]
    );
    assert.equal(calendar.totalContributions, 2);
    for (const week of calendar.weeks.slice(1)) {
      assert.equal(new Date(week.contributionDays[0].date).getUTCDay(), 0);
    }
  });

  it("includes a leap day and ignores pushes outside the range", async () => {
    const calendar = await generateContributionCalendar(
      [repo("2028-02-29T23:59:59Z"), repo("2026-01-01T00:00:00Z")],
      new Date("2028-03-01T00:30:00Z")
    );
    assert.equal(
      days(calendar).find((day) => day.date === "2028-02-29")?.count,
      1
    );
    assert.equal(calendar.totalContributions, 1);
  });
});

describe("repository recency", () => {
  // `updated_at` is recent on all of them, as it is on popular accounts.
  const named = (name: string, pushed_at: string | null) =>
    ({
      name,
      pushed_at,
      updated_at: "2026-12-03T00:00:00Z",
      fork: false,
      stargazers_count: 0,
      forks_count: 0,
    }) as GitHubRepository;
  const input = [
    named("stale", "2026-01-15T00:00:00Z"),
    named("fresh", "2026-11-20T00:00:00Z"),
    named("never", null),
  ];
  const empty: ContributionCalendar = {
    source: "github",
    totalContributions: 0,
    weeks: [],
  };

  it("counts only pushes from the last three months", () => {
    const now = new Date("2026-12-04T00:00:00Z");
    assert.equal(
      calculateActivityMetrics(input, empty, now).activeReposCount,
      1
    );
  });

  it("dates, sorts and highlights by the latest push", () => {
    const rows = transformRepositories(input);
    assert.deepEqual(
      rows.map((row) => row.pushedAt),
      ["Jan 15, 2026", "Nov 20, 2026", "Unavailable"]
    );
    assert.deepEqual(
      sortRepositories(rows, { key: "pushed", direction: "desc" }).map(
        (row) => row.name
      ),
      ["fresh", "stale", "never"]
    );
    assert.equal(pickHighlights(rows).at(-1)?.repo.name, "fresh");
    assert.deepEqual(pickHighlights([rows[2]]), []);
  });

  it("leaves a repository without a push off the fallback calendar", async () => {
    const calendar = await generateContributionCalendar(
      input,
      new Date("2026-12-04T00:00:00Z")
    );
    assert.equal(calendar.totalContributions, 2);
  });
});

describe("months and dates", () => {
  const calendar = (counts: Record<string, number>): ContributionCalendar => ({
    source: "github",
    totalContributions: 0,
    weeks: [
      {
        contributionDays: Object.entries(counts).map(([date, count]) => ({
          date,
          count,
          level: 1,
        })),
      },
    ],
  });
  const month = (counts: Record<string, number>) =>
    calculateActivityMetrics([], calendar(counts)).mostActiveMonth;

  it("names the month in UTC and the most recent of a tie", () => {
    process.env.TZ = "America/Los_Angeles";
    assert.equal(month({ "2026-03-01": 5 }), "March 2026");
    assert.equal(month({ "2026-03-01": 5, "2026-07-01": 5 }), "July 2026");
    assert.equal(month({ "2026-03-01": 0 }), "No activity");
    assert.equal(formatDate("2026-03-01T00:30:00Z"), "Mar 1, 2026");
    process.env.TZ = "Asia/Kolkata";
  });
});

describe("languages", () => {
  it("keeps every language so shares add up to 100%", () => {
    const bytes = Object.fromEntries(
      Array.from({ length: 25 }, (_, i) => [`Language ${i}`, 10])
    );
    const stats = aggregateLanguageStats(
      [repo("2026-01-01T00:00:00Z")],
      new Map([["u/r", bytes]])
    );
    assert.equal(stats.length, 25);
    assert.equal(Math.round(stats.reduce((s, l) => s + l.percentage, 0)), 100);
  });

  it("says how many repositories were read", () => {
    const note = (languageRepos: number, languageReposAttempted: number) =>
      languageNote({
        publicRepos: 20,
        fetchedRepos: 20,
        languageRepos,
        languageReposAttempted,
      });
    assert.match(note(10, 10), /the 10 most recently updated/);
    assert.match(note(1, 1), /the most recently updated original repository\./);
    assert.match(note(1, 10), /1 of the 10 .*couldn’t be read/);
    assert.match(note(0, 10), /couldn’t be read/);
  });
});

describe("activity wording", () => {
  it("never calls fallback pushes contributions", () => {
    const fallback = activityWording("repository_updates");
    const text = [...Object.values(fallback)]
      .map((value) => (typeof value === "function" ? value(2) : value))
      .join(" ");
    assert.doesNotMatch(text, /contribution/i);
    assert.equal(fallback.count(1), "1 repository last pushed");
    assert.equal(activityWording("github").count(1), "1 contribution");
  });
});

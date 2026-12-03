import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseContributionCalendar } from "../lib/utils/calendar-parser.ts";

interface Cell {
  date: string;
  count: number;
  level: number;
  tooltip?: string;
}

function year(count = 0, length = 365): Cell[] {
  return Array.from({ length }, (_, index) => ({
    date: new Date(Date.UTC(2025, 11, 1 + index)).toISOString().slice(0, 10),
    count,
    level: count ? 1 : 0,
  }));
}

/** Mirrors the attributes and tooltip wording of GitHub's markup. */
function render(cells: Cell[]) {
  return cells
    .map(({ date, count, level, tooltip }, index) => {
      const text =
        tooltip ??
        `${count || "No"} contribution${count === 1 ? "" : "s"} on May 1st.`;
      return `<td tabindex="0" data-date="${date}" id="day-${index}" data-level="${level}" role="gridcell"></td>
<tool-tip id="tip-${index}" for="day-${index}">${text}</tool-tip>`;
    })
    .join("\n");
}

const parse = (cells: Cell[]) => parseContributionCalendar(render(cells));

describe("parseContributionCalendar", () => {
  it("reads counts, including thousands separators", () => {
    const cells = year();
    cells[0] = { ...cells[0], count: 1, level: 1 };
    cells[1] = {
      ...cells[1],
      level: 4,
      tooltip: "1,234 contributions on December 2nd.",
    };
    const calendar = parse(cells);
    assert.equal(calendar.totalContributions, 1235);
    assert.equal(calendar.source, "github");
  });

  it("keeps a genuine all-zero year", () => {
    assert.equal(parse(year()).totalContributions, 0);
  });

  it("groups consecutive days into Sunday-first weeks", () => {
    const { weeks } = parse(year());
    assert.equal(weeks.flatMap((week) => week.contributionDays).length, 365);
    for (const week of weeks.slice(1)) {
      const first = week.contributionDays[0].date;
      assert.equal(new Date(first).getUTCDay(), 0);
    }
  });

  it("sorts cells that arrive row by row", () => {
    const { weeks } = parse(year().reverse());
    assert.equal(weeks[0].contributionDays[0].date, "2025-12-01");
  });

  it("rejects colored cells without readable tooltips", () => {
    const cells = year(3).map((cell) => ({ ...cell, tooltip: "Busy day" }));
    assert.throws(() => parse(cells), /no count/);
  });

  it("rejects missing tooltips instead of counting zero", () => {
    const html = render(year()).replace(/<tool-tip[\s\S]*?<\/tool-tip>/, "");
    assert.throws(() => parseContributionCalendar(html), /no count/);
  });

  for (const [name, change] of [
    ["a count without color", { count: 2, level: 0 }],
    ["color without a count", { count: 0, level: 2 }],
  ] as const) {
    it(`rejects ${name}`, () => {
      const cells = year();
      cells[10] = { ...cells[10], ...change };
      assert.throws(() => parse(cells), /disagree/);
    });
  }

  it("rejects duplicate and missing dates", () => {
    const duplicated = year();
    duplicated[10] = { ...duplicated[10], date: duplicated[9].date };
    assert.throws(() => parse(duplicated), /not consecutive/);

    const gap = year(0, 366);
    gap.splice(100, 1);
    assert.throws(() => parse(gap), /not consecutive/);
  });

  it("rejects an impossible date", () => {
    const cells = year();
    cells[cells.length - 1].date = "2026-11-31";
    assert.throws(() => parse(cells), /invalid date/);
  });

  for (const length of [0, 299, 379]) {
    it(`rejects ${length} days`, () => {
      assert.throws(() => parse(year(0, length)), new RegExp(`${length} days`));
    });
  }
});

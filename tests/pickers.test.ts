import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  addDays,
  addMonths,
  dayForKey,
  monthWeeks,
} from "../lib/utils/date-grid.ts";
import { matchOption, optionForKey } from "../lib/utils/listbox.ts";
import { SORT_OPTIONS } from "../lib/utils/repo-sort.ts";

// A zone behind UTC, where local-time arithmetic would show the previous day.
process.env.TZ = "America/Los_Angeles";

describe("date picker arithmetic", () => {
  it("lays a month out as six Sunday-first weeks", () => {
    const weeks = monthWeeks("2026-12");
    assert.equal(weeks.length, 6);
    assert.ok(weeks.every((week) => week.length === 7));
    // 1 December 2026 is a Tuesday.
    assert.deepEqual(weeks[0].slice(0, 4), [
      null,
      null,
      "2026-12-01",
      "2026-12-02",
    ]);
    assert.equal(weeks.flat().filter(Boolean).length, 31);
    assert.equal(monthWeeks("2028-02").flat().filter(Boolean).length, 29);
  });

  it("crosses months and keeps a day inside a shorter one", () => {
    assert.equal(addDays("2026-12-31", 1), "2027-01-01");
    assert.equal(addMonths("2026-03-31", -1), "2026-02-28");
    assert.equal(addMonths("2026-12-15", 1), "2027-01-15");
  });

  it("moves by day, week and month, and stops at the range", () => {
    const move = (key: string, from = "2026-06-10") =>
      dayForKey(key, from, "2026-01-05", "2026-12-03");
    assert.equal(move("ArrowLeft"), "2026-06-09");
    assert.equal(move("ArrowDown"), "2026-06-17");
    // 10 June 2026 is a Wednesday.
    assert.equal(move("Home"), "2026-06-07");
    assert.equal(move("End"), "2026-06-13");
    assert.equal(move("PageUp"), "2026-05-10");
    assert.equal(move("ArrowRight", "2026-12-03"), "2026-12-03");
    assert.equal(move("PageUp", "2026-01-20"), "2026-01-05");
    assert.equal(move("Enter"), null);
  });
});

describe("dropdown keys", () => {
  const labels = SORT_OPTIONS.map((option) => option.label);

  it("moves within the list without wrapping", () => {
    assert.equal(optionForKey("ArrowDown", 0, 10), 1);
    assert.equal(optionForKey("ArrowUp", 0, 10), 0);
    assert.equal(optionForKey("End", 2, 10), 9);
    assert.equal(optionForKey("a", 2, 10), null);
  });

  it("finds options by typing, as a native select does", () => {
    const first = matchOption(labels, "n", 0);
    assert.equal(labels[first], "Name: A to Z");
    // The same letter again steps to the next match.
    assert.equal(labels[matchOption(labels, "nn", first)], "Name: Z to A");
    assert.equal(labels[matchOption(labels, "lang", 0)], "Language: A to Z");
    assert.equal(matchOption(labels, "zz", 0), -1);
  });
});

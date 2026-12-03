import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resultAnnouncement } from "../lib/utils/announcement.ts";
import {
  nextSort,
  SORT_COLUMNS,
  SORT_OPTIONS,
  sortRepositories,
  type SortKey,
} from "../lib/utils/repo-sort.ts";
import type { GitHubAnalytics, RepositoryDisplay } from "../types/github";

function repo(
  name: string,
  stars: number,
  updatedAtIso: string
): RepositoryDisplay {
  return {
    id: stars,
    name,
    description: "",
    stars,
    forks: 10 - stars,
    language: name,
    languageColor: "#000",
    updatedAt: "",
    updatedAtIso,
    url: "",
  };
}

const repos = [
  repo("beta", 2, "2026-01-01T00:00:00Z"),
  repo("alpha", 1, "2026-03-01T00:00:00Z"),
  repo("gamma", 3, "2026-02-01T00:00:00Z"),
];

describe("repository sorting", () => {
  it("offers a small-screen option for every order a header can produce", () => {
    const offered = SORT_OPTIONS.map((o) => `${o.key}:${o.direction}`);
    for (const { key } of SORT_COLUMNS) {
      for (const direction of ["asc", "desc"]) {
        assert.ok(offered.includes(`${key}:${direction}`), key + direction);
      }
    }
    assert.equal(new Set(offered).size, offered.length);
  });

  it("orders by text, number and date", () => {
    const names = (key: SortKey, direction: "asc" | "desc") =>
      sortRepositories(repos, { key, direction }).map((r) => r.name);
    assert.deepEqual(names("name", "asc"), ["alpha", "beta", "gamma"]);
    assert.deepEqual(names("stars", "desc"), ["gamma", "beta", "alpha"]);
    assert.deepEqual(names("forks", "desc"), ["alpha", "beta", "gamma"]);
    assert.deepEqual(names("updated", "asc"), ["beta", "gamma", "alpha"]);
    assert.equal(repos[0].name, "beta", "input is not reordered");
  });

  it("toggles the active column and starts others sensibly", () => {
    const stars = { key: "stars", direction: "desc" } as const;
    assert.equal(nextSort(stars, "stars").direction, "asc");
    assert.equal(nextSort(stars, "name").direction, "asc");
    assert.equal(nextSort(stars, "forks").direction, "desc");
  });
});

describe("result announcements", () => {
  it("announces loading and loaded results, leaving errors to the alert", () => {
    assert.equal(
      resultAnnouncement({ status: "loading", user: "octo" }),
      "Analyzing @octo…"
    );
    const analytics = {
      profile: { name: "The Octocat", username: "octo" },
    } as GitHubAnalytics;
    assert.equal(
      resultAnnouncement({ status: "success", user: "octo", analytics }),
      "Results loaded for The Octocat (@octo)."
    );
    assert.equal(resultAnnouncement({ status: "empty", user: "" }), "");
  });
});

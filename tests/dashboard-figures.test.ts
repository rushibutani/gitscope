import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { noOriginalsMessage, totalsNote } from "../lib/utils/coverage.ts";
import { pickHighlights } from "../lib/utils/highlights.ts";
import type { RepositoryDisplay } from "../types/github";

function repo(
  name: string,
  stars: number,
  forks: number,
  updatedAtIso = "2026-01-01T00:00:00Z"
): RepositoryDisplay {
  return {
    id: name.length,
    name,
    description: "",
    stars,
    forks,
    language: "TypeScript",
    languageColor: "#3178c6",
    updatedAt: updatedAtIso,
    updatedAtIso,
    isStale: false,
    url: `https://github.com/example/${name}`,
  };
}

describe("pickHighlights", () => {
  it("lets one repository win several measures", () => {
    const highlights = pickHighlights([
      repo("Alpha", 100, 80),
      repo("Beta", 1, 1, "2026-02-01T00:00:00Z"),
    ]);
    assert.deepEqual(
      highlights.map((item) => item.repo.name),
      ["Alpha", "Alpha", "Beta"]
    );
  });

  it("omits star and fork awards when every count is zero", () => {
    assert.deepEqual(
      pickHighlights([repo("Solo", 0, 0)]).map((i) => i.label),
      ["Recently updated"]
    );
    assert.deepEqual(pickHighlights([]), []);
  });
});

describe("coverage wording", () => {
  const partial = {
    publicRepos: 240,
    fetchedRepos: 100,
    languageRepos: 10,
    languageReposAttempted: 10,
  };

  it("names the sample behind the totals", () => {
    assert.match(
      totalsNote(partial, 72),
      /72 original repositories among the latest 100 of 240/
    );
  });

  it("does not claim there are no originals beyond the sample", () => {
    assert.match(noOriginalsMessage(partial).title, /in this sample/);
    assert.equal(
      noOriginalsMessage({
        publicRepos: 0,
        fetchedRepos: 0,
        languageRepos: 0,
        languageReposAttempted: 0,
      }).title,
      "No public repositories"
    );
  });
});

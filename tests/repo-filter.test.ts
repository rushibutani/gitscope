import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { filterRepositories, topLanguages } from "../lib/utils/repo-filter.ts";
import type { RepositoryDisplay } from "../types/github";

function repo(name: string, language: string): RepositoryDisplay {
  return {
    id: name.length,
    name,
    description: `About ${name}`,
    stars: 0,
    forks: 0,
    language,
    languageColor: "#000000",
    pushedAt: "",
    pushedAtIso: null,
    url: "",
  };
}

const repos = [
  repo("alpha", "Rust"),
  repo("beta", "TypeScript"),
  repo("gamma", "TypeScript"),
  repo("delta", "Unknown"),
  repo("epsilon", "Go"),
];
const names = (list: RepositoryDisplay[]) => list.map((item) => item.name);

describe("language chips", () => {
  it("orders by count then name, without unknown languages", () => {
    assert.deepEqual(topLanguages(repos), ["TypeScript", "Go", "Rust"]);
    assert.deepEqual(topLanguages(repos, 1), ["TypeScript"]);
    assert.deepEqual(topLanguages([]), []);
  });
});

describe("repository filter", () => {
  it("keeps everything with no text or language", () => {
    assert.equal(filterRepositories(repos, "  ", null).length, repos.length);
  });

  it("combines the language and the text", () => {
    assert.deepEqual(names(filterRepositories(repos, "", "TypeScript")), [
      "beta",
      "gamma",
    ]);
    assert.deepEqual(names(filterRepositories(repos, "GAM", "TypeScript")), [
      "gamma",
    ]);
    assert.deepEqual(filterRepositories(repos, "alpha", "Go"), []);
  });
});

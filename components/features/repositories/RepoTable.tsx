"use client";

import { useMemo, useState } from "react";
import type {
  AnalysisCoverage,
  RepositoryDisplay,
} from "../../../types/github";
import { SearchIcon } from "../../ui";
import {
  nextSort,
  SORT_COLUMNS,
  SORT_OPTIONS,
  sortRepositories,
  type Sort,
  type SortKey,
} from "../../../lib/utils/repo-sort";
import RepoRow from "./RepoRow";

const PAGE_SIZE = 20;

const COLUMN_WIDTHS: Record<SortKey, string> = {
  name: "",
  language: "w-[156px]",
  stars: "w-[106px]",
  forks: "w-[106px]",
  updated: "w-[146px]",
};

/** Which repositories the table holds: all public ones, or only the most recent 100. */
function scopeNote({ publicRepos, fetchedRepos }: AnalysisCoverage) {
  return publicRepos > fetchedRepos
    ? `Original repositories among the ${fetchedRepos} most recently updated of ${publicRepos.toLocaleString("en-US")} public ones.`
    : "Every original public repository. Forks aren’t listed.";
}

export default function RepoTable({
  repositories,
  coverage,
}: {
  repositories: RepositoryDisplay[];
  coverage: AnalysisCoverage;
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>({ key: "stars", direction: "desc" });
  const [limit, setLimit] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const rows = needle
      ? repositories.filter((repo) =>
          [repo.name, repo.description, repo.language].some((value) =>
            value.toLowerCase().includes(needle)
          )
        )
      : repositories;
    return sortRepositories(rows, sort);
  }, [repositories, query, sort]);
  const visible = filtered.slice(0, limit);

  function applySort(next: Sort) {
    setSort(next);
    setLimit(PAGE_SIZE);
  }

  return (
    <section aria-labelledby="repository-heading">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h2
            id="repository-heading"
            className="text-xl font-semibold tracking-tight"
          >
            Repository Explorer
          </h2>
          <p className="mt-1.5 text-sm text-muted">{scopeNote(coverage)}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative">
            <span className="sr-only">Search repositories</span>
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setLimit(PAGE_SIZE);
              }}
              className="control-input pl-9"
              placeholder="Search repositories…"
            />
          </label>
          <label className="md:hidden">
            <span className="sr-only">Sort repositories</span>
            <select
              className="control-input min-w-48"
              value={`${sort.key}:${sort.direction}`}
              onChange={(event) => {
                const option = SORT_OPTIONS.find(
                  ({ key, direction }) =>
                    `${key}:${direction}` === event.target.value
                );
                if (option) {
                  applySort({ key: option.key, direction: option.direction });
                }
              }}
            >
              {SORT_OPTIONS.map(({ key, direction, label }) => (
                <option
                  key={`${key}:${direction}`}
                  value={`${key}:${direction}`}
                >
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <p role="status" className="mt-5 text-xs text-muted">
        Showing {visible.length} of {filtered.length} matching repositories
      </p>

      <div className="mt-3 border-y border-border">
        {/*
          Small screens lay each row out as a block. Changing the display of
          table elements can drop their semantics, so the roles are explicit.
        */}
        <table
          role="table"
          aria-labelledby="repository-heading"
          className="block w-full text-left md:table md:table-fixed md:border-collapse"
        >
          <thead role="rowgroup" className="hidden md:table-header-group">
            <tr role="row" className="border-b border-border">
              {SORT_COLUMNS.map(({ key, label }, index) => {
                const active = sort.key === key;
                const ascending = sort.direction === "asc";
                return (
                  <th
                    key={key}
                    role="columnheader"
                    scope="col"
                    aria-sort={
                      active
                        ? ascending
                          ? "ascending"
                          : "descending"
                        : undefined
                    }
                    className={`px-2 py-2 text-xs font-normal uppercase tracking-wider text-muted first:pl-4 last:pr-4 ${COLUMN_WIDTHS[key]}`}
                  >
                    <button
                      type="button"
                      onClick={() => applySort(nextSort(sort, key))}
                      className={`focus-ring flex min-h-8 w-full items-center gap-1 rounded uppercase hover:text-foreground ${index > 1 ? "justify-end" : ""}`}
                    >
                      {label}
                      <span aria-hidden="true">
                        {active ? (ascending ? "↑" : "↓") : "↕"}
                      </span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody
            role="rowgroup"
            className="block divide-y divide-border md:table-row-group"
          >
            {visible.map((repo) => (
              <RepoRow key={repo.id} repo={repo} />
            ))}
          </tbody>
        </table>
        {!filtered.length && (
          <p className="py-10 text-center text-sm text-muted">
            No repositories match your search.
          </p>
        )}
      </div>

      {visible.length < filtered.length && (
        <div className="mt-6 text-center">
          <button
            type="button"
            className="secondary-button"
            onClick={() => setLimit((current) => current + PAGE_SIZE)}
          >
            Load more
          </button>
        </div>
      )}
    </section>
  );
}

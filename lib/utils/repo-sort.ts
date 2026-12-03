import type { RepositoryDisplay } from "../../types/github";

export type SortKey = "name" | "language" | "stars" | "forks" | "pushed";
export type SortDirection = "asc" | "desc";
export type Sort = { key: SortKey; direction: SortDirection };

export const SORT_COLUMNS: { key: SortKey; label: string }[] = [
  { key: "name", label: "Repository" },
  { key: "language", label: "Language" },
  { key: "stars", label: "Stars" },
  { key: "forks", label: "Forks" },
  { key: "pushed", label: "Last push" },
];

/**
 * Every order the column headers can produce, so the small-screen select can
 * show whichever one is active after a resize.
 */
export const SORT_OPTIONS: (Sort & { label: string })[] = [
  { key: "stars", direction: "desc", label: "Stars: most first" },
  { key: "stars", direction: "asc", label: "Stars: fewest first" },
  { key: "forks", direction: "desc", label: "Forks: most first" },
  { key: "forks", direction: "asc", label: "Forks: fewest first" },
  { key: "pushed", direction: "desc", label: "Last push: newest first" },
  { key: "pushed", direction: "asc", label: "Last push: oldest first" },
  { key: "name", direction: "asc", label: "Name: A to Z" },
  { key: "name", direction: "desc", label: "Name: Z to A" },
  { key: "language", direction: "asc", label: "Language: A to Z" },
  { key: "language", direction: "desc", label: "Language: Z to A" },
];

/** A header toggles its own column; a new column starts where readers expect. */
export function nextSort(current: Sort, key: SortKey): Sort {
  if (current.key === key) {
    return { key, direction: current.direction === "asc" ? "desc" : "asc" };
  }
  const textual = key === "name" || key === "language";
  return { key, direction: textual ? "asc" : "desc" };
}

/** A repository without a push date sorts as the oldest. */
function pushTime({ pushedAtIso }: RepositoryDisplay) {
  return pushedAtIso ? Date.parse(pushedAtIso) : 0;
}

export function sortRepositories(
  repositories: RepositoryDisplay[],
  { key, direction }: Sort
) {
  const multiplier = direction === "asc" ? 1 : -1;
  return [...repositories].sort((a, b) => {
    if (key === "name" || key === "language") {
      return a[key].localeCompare(b[key]) * multiplier;
    }
    if (key === "pushed") return (pushTime(a) - pushTime(b)) * multiplier;
    return (a[key] - b[key]) * multiplier;
  });
}

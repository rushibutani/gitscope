import type { RepositoryDisplay } from "../../types/github";
import { formatCompactNumber } from "./formatting.ts";

export interface RepositoryHighlight {
  label: string;
  repo: RepositoryDisplay;
  stat: string;
}

/** The first repository with the highest value, so ties keep the list's order. */
function maxBy(
  repositories: RepositoryDisplay[],
  value: (repo: RepositoryDisplay) => number
) {
  return repositories.reduce((best, repo) =>
    value(repo) > value(best) ? repo : best
  );
}

function count(amount: number, unit: string) {
  return `${formatCompactNumber(amount)} ${unit}${amount === 1 ? "" : "s"}`;
}

/**
 * Each measure is judged on its own, so one repository can win several.
 * Star and fork highlights are left out when every count is zero.
 */
export function pickHighlights(
  repositories: RepositoryDisplay[]
): RepositoryHighlight[] {
  if (!repositories.length) return [];
  const starred = maxBy(repositories, (repo) => repo.stars);
  const forked = maxBy(repositories, (repo) => repo.forks);
  const pushed = repositories.filter((repo) => repo.pushedAtIso);

  const highlights: RepositoryHighlight[] = [];
  if (starred.stars > 0) {
    highlights.push({
      label: "Most starred",
      repo: starred,
      stat: count(starred.stars, "star"),
    });
  }
  if (forked.forks > 0) {
    highlights.push({
      label: "Most forked",
      repo: forked,
      stat: count(forked.forks, "fork"),
    });
  }
  if (pushed.length) {
    const recent = maxBy(pushed, (repo) => Date.parse(repo.pushedAtIso ?? ""));
    highlights.push({
      label: "Latest push",
      repo: recent,
      stat: recent.pushedAt,
    });
  }
  return highlights;
}

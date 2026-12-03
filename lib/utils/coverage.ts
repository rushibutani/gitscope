import type { AnalysisCoverage } from "../../types/github";

/** True when the account has more public repositories than were fetched. */
export function isPartialSample({ publicRepos, fetchedRepos }: AnalysisCoverage) {
  return publicRepos > fetchedRepos;
}

/** Says what the star and fork totals are added up from. */
export function totalsNote(coverage: AnalysisCoverage, originalRepos: number) {
  const { publicRepos, fetchedRepos } = coverage;
  const scope = isPartialSample(coverage)
    ? `the latest ${fetchedRepos} of ${publicRepos} public repositories`
    : `${fetchedRepos} public ${fetchedRepos === 1 ? "repository" : "repositories"}`;
  return `Stars and forks count ${originalRepos} original ${originalRepos === 1 ? "repository" : "repositories"} among ${scope}. Forks aren’t counted.`;
}

/** Explains why there are no repository insights, without claiming more than was read. */
export function noOriginalsMessage(coverage: AnalysisCoverage) {
  if (isPartialSample(coverage)) {
    return {
      title: "No original repositories in this sample",
      detail: `The latest ${coverage.fetchedRepos} of ${coverage.publicRepos} public repositories are all forks. Older repositories weren’t read.`,
    };
  }
  if (coverage.fetchedRepos > 0) {
    return {
      title: "No original repositories",
      detail:
        "Every public repository on this account is a fork, so there are no language or repository insights.",
    };
  }
  return {
    title: "No public repositories",
    detail:
      "This account has no public repositories, so there are no language or repository insights.",
  };
}

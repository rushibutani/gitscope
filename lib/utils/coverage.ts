import type { AnalysisCoverage } from "../../types/github";

/** Account sizes can pass 1,000, so they are grouped like elsewhere. */
function formatCount(value: number) {
  return value.toLocaleString("en-US");
}

/** True when the account has more public repositories than were fetched. */
export function isPartialSample({
  publicRepos,
  fetchedRepos,
}: AnalysisCoverage) {
  return publicRepos > fetchedRepos;
}

/** Says what the star and fork totals are added up from. */
export function totalsNote(coverage: AnalysisCoverage, originalRepos: number) {
  const { publicRepos, fetchedRepos } = coverage;
  const scope = isPartialSample(coverage)
    ? `the latest ${fetchedRepos} of ${formatCount(publicRepos)} public repositories`
    : `${fetchedRepos} public ${fetchedRepos === 1 ? "repository" : "repositories"}`;
  return `Stars and forks count ${originalRepos} original ${originalRepos === 1 ? "repository" : "repositories"} among ${scope}. Forks aren’t counted.`;
}

/** Explains why there are no repository insights, without claiming more than was read. */
export function noOriginalsMessage(coverage: AnalysisCoverage) {
  if (isPartialSample(coverage)) {
    return {
      title: "No original repositories in this sample",
      detail: `The latest ${coverage.fetchedRepos} of ${formatCount(coverage.publicRepos)} public repositories are all forks. Older repositories weren’t read.`,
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

/** Says what the language percentages are a share of, and what is missing. */
export function languageNote({
  languageRepos: read,
  languageReposAttempted: attempted,
}: AnalysisCoverage) {
  if (!read) {
    return "Languages by code size. The repository languages couldn’t be read for this analysis.";
  }
  let sample: string;
  if (read < attempted) {
    sample = `${read} of the ${attempted} most recently updated original repositories; the rest couldn’t be read`;
  } else if (read === 1) {
    sample = "the most recently updated original repository";
  } else {
    sample = `the ${read} most recently updated original repositories`;
  }
  return `Share of code by size, across ${sample}. Forks aren’t counted.`;
}

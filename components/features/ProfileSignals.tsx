import type { GitHubAnalytics } from "../../types/github";

export default function ProfileSignals({
  analytics,
}: {
  analytics: GitHubAnalytics;
}) {
  const { languages, repositories, activity, coverage } = analytics;
  const top = languages[0];
  // The share and the name come from the same repository: the most starred one.
  const topRepo = [...repositories].sort((a, b) => b.stars - a.stars)[0];
  const totalStars = repositories.reduce((sum, repo) => sum + repo.stars, 0);
  const topShare =
    totalStars && topRepo ? Math.round((topRepo.stars / totalStars) * 100) : 0;
  // Past 100 public repositories only the latest 100 are read, so counts say what they cover.
  const sampled = coverage.publicRepos > coverage.fetchedRepos;
  const latest = sampled ? ` of the latest ${coverage.fetchedRepos}` : "";
  const starScope = sampled
    ? ` in the latest ${coverage.fetchedRepos} repositories`
    : "";

  const signals = [
    [
      "Primary language",
      top
        ? `${top.language} · ${top.percentage.toFixed(1)}% of analyzed code`
        : "No language data",
    ],
    [
      "Language breadth",
      languages.length
        ? `${languages.length} language${languages.length === 1 ? "" : "s"} represented`
        : "Not available",
    ],
    [
      "Repository concentration",
      totalStars
        ? `${topShare}% of stars${starScope} belong to the top repository (${topRepo.name})`
        : "No stars across analyzed repositories",
    ],
    [
      "Recent maintenance",
      `${activity.activeReposCount}${latest} ${!sampled && activity.activeReposCount === 1 ? "repo" : "repos"} pushed to in the last 3 months`,
    ],
  ];

  return (
    <section aria-labelledby="signals-heading" className="panel panel-body">
      <h2 id="signals-heading" className="section-title">
        Profile Signals
      </h2>
      <p className="mt-1.5 text-sm text-muted">
        Deterministic observations from public data.
      </p>
      <dl className="mt-5 divide-y divide-border border-t border-border">
        {signals.map(([term, detail]) => (
          <div key={term} className="py-4 last:pb-0">
            <dt className="text-xs uppercase tracking-wider text-muted">
              {term}
            </dt>
            <dd className="mt-1.5 break-words text-sm leading-6">{detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

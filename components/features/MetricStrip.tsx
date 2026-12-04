import type { GitHubAnalytics } from "../../types/github";
import { totalsNote } from "../../lib/utils/coverage";
import { formatCompactNumber } from "../../lib/utils/formatting";

export default function MetricStrip({
  analytics,
}: {
  analytics: GitHubAnalytics;
}) {
  const { activity, coverage, repositories } = analytics;
  const totalForks = repositories.reduce((sum, repo) => sum + repo.forks, 0);
  // Past 100 public repositories only the latest are read.
  const sampled = coverage.publicRepos > coverage.fetchedRepos;
  const metrics: [string, number, string][] = [
    ["Stars on original repos", activity.totalStars, "tile-yellow"],
    ["Forks of original repos", totalForks, "tile-mint"],
    [
      sampled
        ? `Of the latest ${coverage.fetchedRepos} repos, pushed to in the last 3 months`
        : "Repos pushed to in the last 3 months",
      activity.activeReposCount,
      "tile-dark",
    ],
  ];

  return (
    <section aria-label="Key profile metrics">
      <dl className="grid gap-4 md:grid-cols-3">
        {metrics.map(([label, value, tone]) => (
          <div
            key={label}
            className={`tile ${tone} flex-col-reverse justify-end gap-3`}
          >
            <dt className="text-sm font-medium">{label}</dt>
            <dd className="tile-value" title={value.toLocaleString("en-US")}>
              {formatCompactNumber(value)}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 px-2 text-xs leading-5 text-muted">
        {totalsNote(coverage, repositories.length)}
      </p>
    </section>
  );
}

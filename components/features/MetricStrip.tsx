import type { GitHubAnalytics } from "../../types/github";
import { activityWording } from "../../lib/utils/activity-wording";
import { totalsNote } from "../../lib/utils/coverage";
import { formatCompactNumber } from "../../lib/utils/formatting";

export default function MetricStrip({
  analytics,
}: {
  analytics: GitHubAnalytics;
}) {
  const { activity, contributions, coverage, repositories } = analytics;
  const totalForks = repositories.reduce((sum, repo) => sum + repo.forks, 0);
  const metrics: [string, number][] = [
    ["Stars on analyzed repos", activity.totalStars],
    ["Forks of analyzed repos", totalForks],
    [
      activityWording(contributions.source).metricLabel,
      contributions.totalContributions,
    ],
  ];

  return (
    <section aria-label="Key profile metrics">
      <div className="metric-strip">
        {metrics.map(([label, value]) => (
          <div key={label} className="metric-item">
            <strong title={value.toLocaleString("en-US")}>
              {formatCompactNumber(value)}
            </strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 px-1 text-xs leading-5 text-muted">
        {totalsNote(coverage, repositories.length)}
      </p>
    </section>
  );
}

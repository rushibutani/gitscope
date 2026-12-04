import type { ContributionCalendar } from "../../types/github";
import { activityWording } from "../../lib/utils/activity-wording";
import { formatCompactNumber } from "../../lib/utils/formatting";

/** The year's headline figure, labeled by where the calendar came from. */
export default function ContributionTile({
  contributions,
}: {
  contributions: ContributionCalendar;
}) {
  const total = contributions.totalContributions;

  return (
    <section
      aria-label="Activity in the last year"
      className="tile tile-blue justify-between gap-8"
    >
      <p className="font-semibold">
        {activityWording(contributions.source).metricLabel}
      </p>
      <p
        className="display break-words text-7xl leading-none xl:text-8xl"
        title={total.toLocaleString("en-US")}
      >
        {formatCompactNumber(total)}
      </p>
      <p className="text-sm">Last 12 months</p>
    </section>
  );
}

import type { ContributionCalendar } from "../../types/github";

/**
 * The calendar has two sources with different units. GitHub reports
 * contributions; the fallback counts repositories by their latest push.
 */
export function activityWording(source: ContributionCalendar["source"]) {
  if (source === "github") {
    return {
      title: "Contribution activity",
      description:
        "Daily contributions as shown on this GitHub profile, which can include anonymized private ones.",
      metricLabel: "Contributions",
      totalLabel: "Total contributions",
      averageLabel: "Monthly average",
      legendLabel: "Contribution intensity from less to more",
      count: (n: number) => `${n} contribution${n === 1 ? "" : "s"}`,
    };
  }
  return {
    title: "Public repository activity",
    description:
      "Each fetched repository, forks included, counted once on the day of its latest push (UTC).",
    metricLabel: "Repos pushed, last year",
    totalLabel: "Repositories pushed",
    averageLabel: "Repos per month",
    legendLabel: "Repositories pushed per day, from fewer to more",
    count: (n: number) =>
      `${n} ${n === 1 ? "repository" : "repositories"} last pushed`,
  };
}

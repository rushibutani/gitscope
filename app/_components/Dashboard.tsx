import ContributionChart from "../../components/features/ContributionChart";
import LanguageChart from "../../components/features/LanguageChart";
import MetricStrip from "../../components/features/MetricStrip";
import ProfileCard from "../../components/features/ProfileCard";
import ProfileSignals from "../../components/features/ProfileSignals";
import RepositoryHighlights from "../../components/features/RepositoryHighlights";
import RepoTable from "../../components/features/repositories/RepoTable";
import { noOriginalsMessage } from "../../lib/utils/coverage";
import type { GitHubAnalytics } from "../../types/github";

export default function Dashboard({
  analytics,
}: {
  analytics: GitHubAnalytics;
}) {
  const {
    profile,
    activity,
    repositories,
    languages,
    contributions,
    coverage,
  } = analytics;
  const noOriginals = noOriginalsMessage(coverage);

  return (
    <div className="space-y-14">
      <ProfileCard profile={profile} />
      <MetricStrip analytics={analytics} />
      {/* The calendar has its own source, so it shows even without original repositories. */}
      <ContributionChart contributions={contributions} activity={activity} />
      {!repositories.length ? (
        <section className="rounded-xl border border-border bg-surface px-6 py-14 text-center">
          <h2 className="text-2xl font-semibold">{noOriginals.title}</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted">
            {noOriginals.detail}
          </p>
        </section>
      ) : (
        <>
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,.55fr)]">
            <LanguageChart languages={languages} coverage={coverage} />
            <ProfileSignals analytics={analytics} />
          </div>
          <RepositoryHighlights repositories={repositories} />
          <RepoTable repositories={repositories} coverage={coverage} />
        </>
      )}
    </div>
  );
}

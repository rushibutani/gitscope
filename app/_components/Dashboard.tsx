import ContributionChart from "../../components/features/ContributionChart";
import ContributionTile from "../../components/features/ContributionTile";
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
    <div className="enter-stagger space-y-6">
      <div className="enter-first grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <ProfileCard profile={profile} />
        <ContributionTile contributions={contributions} />
      </div>
      {repositories.length > 0 && <MetricStrip analytics={analytics} />}
      {/* The calendar has its own source, so it shows even without original repositories. */}
      <ContributionChart contributions={contributions} activity={activity} />
      {!repositories.length ? (
        <section className="panel px-6 py-14 text-center">
          <h2 className="section-title">{noOriginals.title}</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted">
            {noOriginals.detail}
          </p>
        </section>
      ) : (
        <>
          <RepositoryHighlights repositories={repositories} />
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,.55fr)]">
            <LanguageChart languages={languages} coverage={coverage} />
            <ProfileSignals analytics={analytics} />
          </div>
          <RepoTable repositories={repositories} coverage={coverage} />
        </>
      )}
    </div>
  );
}

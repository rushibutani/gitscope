import type {
  GitHubUser,
  GitHubRepository,
  ProfileData,
  LanguageStats,
  RepositoryDisplay,
  ActivityMetrics,
  GitHubAnalytics,
  ContributionCalendar,
} from "../types/github";
import { getLanguageColor } from "./github-api.ts";
import { formatDate } from "./utils/formatting.ts";

/**
 * Transform GitHub user data to profile display format
 */
export function transformProfile(user: GitHubUser): ProfileData {
  return {
    username: user.login,
    name: user.name || user.login,
    avatarUrl: user.avatar_url,
    bio: user.bio || "",
    followers: user.followers,
    following: user.following,
    publicRepos: user.public_repos,
    location: user.location || "",
    company: user.company || "",
    blog: user.blog || "",
    profileUrl: user.html_url,
    joinDate: formatDate(user.created_at),
  };
}

/**
 * Aggregate language statistics across all repositories
 */
export function aggregateLanguageStats(
  repositories: GitHubRepository[],
  languagesData: Map<string, Record<string, number>>
): LanguageStats[] {
  const languageTotals = new Map<string, number>();

  // Filter out forked repositories
  const ownRepos = repositories.filter((repo) => !repo.fork);

  // Aggregate language bytes
  ownRepos.forEach((repo) => {
    const repoLanguages = languagesData.get(repo.full_name);
    if (repoLanguages) {
      Object.entries(repoLanguages).forEach(([language, bytes]) => {
        const current = languageTotals.get(language) || 0;
        languageTotals.set(language, current + bytes);
      });
    }
  });

  // Calculate total bytes
  const totalBytes = Array.from(languageTotals.values()).reduce(
    (sum, bytes) => sum + bytes,
    0
  );

  // Transform to percentage-based stats
  const stats: LanguageStats[] = Array.from(languageTotals.entries())
    .map(([language, bytes]) => ({
      language,
      percentage: (bytes / totalBytes) * 100,
      bytes,
      color: getLanguageColor(language),
    }))
    // Every language is kept, so shares add up and breadth is not capped.
    .sort((a, b) => b.percentage - a.percentage);

  return stats;
}

/**
 * Transform repositories for display table
 */
export function transformRepositories(
  repositories: GitHubRepository[]
): RepositoryDisplay[] {
  return repositories
    .filter((repo) => !repo.fork) // Exclude forks
    .map((repo) => ({
      id: repo.id,
      name: repo.name,
      description: repo.description || "No description provided",
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      language: repo.language || "Unknown",
      languageColor: getLanguageColor(repo.language || ""),
      pushedAt: repo.pushed_at ? formatDate(repo.pushed_at) : "Unavailable",
      pushedAtIso: repo.pushed_at,
      url: repo.html_url,
    }))
    .sort((a, b) => b.stars - a.stars); // Sort by stars
}

/**
 * Calculate activity metrics
 */
export function calculateActivityMetrics(
  repositories: GitHubRepository[],
  contributions: ContributionCalendar,
  now = new Date()
): ActivityMetrics {
  const threeMonthsAgo = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth() - 3,
    now.getUTCDate()
  );

  // Keep activity, stars, and the repository explorer on the same scope:
  // original public repositories only (forks are excluded).
  const ownRepositories = repositories.filter((repo) => !repo.fork);

  // Count repositories pushed to in the last three months. `updated_at` also
  // moves without any code change, so it would overstate this.
  const activeRepos = ownRepositories.filter(
    (repo) => repo.pushed_at && Date.parse(repo.pushed_at) >= threeMonthsAgo
  );

  // Calculate total stars
  const totalStars = ownRepositories.reduce(
    (sum, repo) => sum + repo.stargazers_count,
    0
  );

  // Find most active month
  const monthlyContributions = new Map<string, number>();
  contributions.weeks.forEach((week) => {
    week.contributionDays.forEach((day) => {
      const month = day.date.substring(0, 7); // YYYY-MM
      const current = monthlyContributions.get(month) || 0;
      monthlyContributions.set(month, current + day.count);
    });
  });

  // On a tie, the most recent month wins.
  const mostActiveMonth = Array.from(monthlyContributions.entries()).sort(
    (a, b) => b[1] - a[1] || b[0].localeCompare(a[0])
  )[0];

  const mostActiveMonthName = mostActiveMonth?.[1]
    ? new Date(mostActiveMonth[0]).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        timeZone: "UTC",
      })
    : "No activity";

  // Calculate average contributions per month
  const averageContributionsPerMonth = contributions.totalContributions / 12;

  return {
    totalContributions: contributions.totalContributions,
    averageContributionsPerMonth: Math.round(averageContributionsPerMonth),
    mostActiveMonth: mostActiveMonthName,
    totalStars,
    activeReposCount: activeRepos.length,
  };
}

/**
 * Main transformer: combine all data into analytics dashboard data
 */
export function transformGitHubData(
  user: GitHubUser,
  repositories: GitHubRepository[],
  languagesData: Map<string, Record<string, number>>,
  contributions: ContributionCalendar,
  languageReposAttempted = languagesData.size
): GitHubAnalytics {
  return {
    profile: transformProfile(user),
    languages: aggregateLanguageStats(repositories, languagesData),
    repositories: transformRepositories(repositories),
    contributions,
    activity: calculateActivityMetrics(repositories, contributions),
    coverage: {
      publicRepos: user.public_repos,
      fetchedRepos: repositories.length,
      languageRepos: languagesData.size,
      languageReposAttempted,
    },
  };
}

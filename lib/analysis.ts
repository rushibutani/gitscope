import type { ApiError, GitHubAnalytics } from "../types/github";
import { REPO_LIMITS, REQUEST_LIMITS } from "./constants/thresholds.ts";
import {
  fetchPublicContributionCalendar,
  fetchRepositoryLanguages,
  fetchUserProfile,
  fetchUserRepositories,
  generateContributionCalendar,
  GitHubApiError,
} from "./github-api.ts";
import { transformGitHubData } from "./transformers.ts";
import {
  BusyError,
  createLimiter,
  forEachWithConcurrency,
} from "./utils/concurrency.ts";
import { logger } from "./utils/logger.ts";
import { parseUsername } from "./utils/username.ts";

export type AnalysisResult =
  | { data: GitHubAnalytics; error?: undefined }
  | { data?: undefined; error: ApiError };

interface Analysis {
  data: GitHubAnalytics;
  /** False when an optional read failed, so the result is not reused. */
  complete: boolean;
}

const inFlight = new Map<string, Promise<AnalysisResult>>();
const recent = new Map<string, { expires: number; result: AnalysisResult }>();
let limiter: ReturnType<typeof createLimiter> | undefined;

/** Combine deadlines: whichever ends first cancels the work. */
function within(parent: AbortSignal, ms: number) {
  return AbortSignal.any([parent, AbortSignal.timeout(ms)]);
}

async function readLanguages(
  username: string,
  names: { name: string; full_name: string }[],
  deadline: AbortSignal
) {
  const languages = new Map<string, Record<string, number>>();
  // A rate limit on one read means the rest would be refused too.
  const stop = new AbortController();
  const signal = AbortSignal.any([deadline, stop.signal]);
  let failed = 0;

  await forEachWithConcurrency(
    names,
    REQUEST_LIMITS.LANGUAGE_CONCURRENCY,
    async (repo) => {
      if (signal.aborted) return;
      try {
        languages.set(
          repo.full_name,
          await fetchRepositoryLanguages(username, repo.name, signal)
        );
      } catch (error) {
        failed++;
        if (error instanceof GitHubApiError && error.type === "rate_limit") {
          stop.abort();
        }
      }
    }
  );
  if (languages.size < names.length) {
    logger.warn("Some repository languages were not read", {
      attempted: names.length,
      read: languages.size,
      failed,
    });
  }
  return languages;
}

async function analyze(username: string): Promise<Analysis> {
  const deadline = AbortSignal.timeout(REQUEST_LIMITS.ANALYSIS_MS);
  const user = await fetchUserProfile(username, deadline);

  // The calendar is independent of the repository reads, so start it now.
  const calendar = fetchPublicContributionCalendar(
    username,
    within(deadline, REQUEST_LIMITS.OPTIONAL_MS)
  ).catch((error) => {
    logger.warn("Contribution calendar unavailable; using repository updates", {
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return null;
  });

  const repositories = await fetchUserRepositories(username, deadline);
  const sample = repositories
    .filter((repo) => !repo.fork)
    .slice(0, REPO_LIMITS.API_ANALYSIS_LIMIT);

  const [languages, contributions] = await Promise.all([
    readLanguages(
      username,
      sample,
      within(deadline, REQUEST_LIMITS.OPTIONAL_MS)
    ),
    calendar,
  ]);

  return {
    data: transformGitHubData(
      user,
      repositories,
      languages,
      contributions ?? (await generateContributionCalendar(repositories)),
      sample.length
    ),
    complete: contributions !== null && languages.size === sample.length,
  };
}

function failure(
  message: string,
  status: number,
  type: ApiError["type"]
): AnalysisResult {
  return { error: { message, status, type } };
}

function toFailure(error: unknown): AnalysisResult {
  if (error instanceof BusyError) {
    return failure(
      "GitScope is busy. Please try again in a moment.",
      503,
      "rate_limit"
    );
  }
  if (error instanceof GitHubApiError) {
    logger.warn("GitHub API error", { status: error.status, type: error.type });
    return failure(error.message, error.status, error.type);
  }
  logger.error("Unexpected analysis error", error as Error);
  return failure("An unexpected error occurred", 500, "server_error");
}

function remember(key: string, result: AnalysisResult) {
  recent.delete(key);
  recent.set(key, {
    expires: Date.now() + REQUEST_LIMITS.RESULT_TTL_MS,
    result,
  });
  if (recent.size > REQUEST_LIMITS.RESULT_ENTRIES) {
    recent.delete(recent.keys().next().value as string);
  }
}

/**
 * The one entry point for analyzing a profile. Concurrent requests for a login
 * share one analysis, recent complete results skip the queue, and the number
 * of analyses running at once is capped. All of this is per server instance.
 */
export function getAnalysis(input: unknown): Promise<AnalysisResult> {
  const username = parseUsername(input);
  if (!username) {
    return Promise.resolve(
      failure("Enter a valid GitHub username", 400, "not_found")
    );
  }

  const key = username.toLowerCase();
  const cached = recent.get(key);
  if (cached && cached.expires > Date.now()) {
    return Promise.resolve(cached.result);
  }
  const pending = inFlight.get(key);
  if (pending) return pending;

  limiter ??= createLimiter({
    max: REQUEST_LIMITS.ACTIVE_ANALYSES,
    maxQueue: REQUEST_LIMITS.QUEUED_ANALYSES,
    maxWaitMs: REQUEST_LIMITS.QUEUE_WAIT_MS,
  });
  const request = limiter(() => analyze(username))
    .then(({ data, complete }) => {
      const result: AnalysisResult = { data };
      if (complete) remember(key, result);
      return result;
    })
    .catch(toFailure)
    .finally(() => inFlight.delete(key));
  inFlight.set(key, request);
  return request;
}

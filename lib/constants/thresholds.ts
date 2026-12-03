/** The public origin used for canonical and social URLs. */
export const SITE_URL = "https://gitscope-insights.vercel.app";

/**
 * Repository analysis limits
 */
export const REPO_LIMITS = {
  API_ANALYSIS_LIMIT: 10,
} as const;

/**
 * Bounds on upstream work. Visitors share one GitHub quota and one server.
 * Mutable so tests can shorten the timings.
 */
export const REQUEST_LIMITS = {
  /** One upstream attempt. */
  ATTEMPT_MS: 5_000,
  /** Everything one analysis may do. */
  ANALYSIS_MS: 12_000,
  /** The calendar, and separately all language reads. */
  OPTIONAL_MS: 6_000,
  LANGUAGE_CONCURRENCY: 4,
  /** Analyses running at once, and waiting for a slot, per server instance. */
  ACTIVE_ANALYSES: 4,
  QUEUED_ANALYSES: 20,
  QUEUE_WAIT_MS: 8_000,
  /** How long a complete analysis is reused, and how many are kept. */
  RESULT_TTL_MS: 5 * 60_000,
  RESULT_ENTRIES: 50,
};

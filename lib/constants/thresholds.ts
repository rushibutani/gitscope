/** The public origin used for canonical and social URLs. */
export const SITE_URL = "https://gitscope-insights.vercel.app";

/**
 * Activity score thresholds
 */
export const ACTIVITY_THRESHOLDS = {
  HIGH: 70,
  MEDIUM: 40,
  LOW: 0,
} as const;

/**
 * Repository analysis limits
 */
export const REPO_LIMITS = {
  API_ANALYSIS_LIMIT: 10,
  DISPLAY_TOP_LANGUAGES: 20,
} as const;

/**
 * Staleness thresholds (in days)
 */
export const STALENESS_DAYS = {
  ACTIVE: 30,
  MODERATE: 180,
} as const;

/**
 * Activity level thresholds
 */
export const ACTIVITY_LEVEL_THRESHOLDS = {
  HIGH: 50,
  MEDIUM: 20,
  LOW: 5,
} as const;

/**
 * Activity score calculation weights
 */
export const ACTIVITY_SCORE_WEIGHTS = {
  CONTRIBUTION_MAX: 40,
  CONTRIBUTION_DIVISOR: 500,
  STAR_MAX: 30,
  STAR_DIVISOR: 100,
  RECENT_ACTIVITY_MAX: 30,
  RECENT_ACTIVITY_DIVISOR: 10,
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

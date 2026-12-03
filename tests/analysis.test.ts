import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import { getAnalysis } from "../lib/analysis.ts";
import { REQUEST_LIMITS } from "../lib/constants/thresholds.ts";

type Route = "profile" | "repos" | "languages" | "calendar";
type Handler = (signal: AbortSignal) => Response | Promise<Response>;

const realFetch = globalThis.fetch;
const realLog = console.log;
const defaults = { ...REQUEST_LIMITS };
let calls: Route[] = [];
let urls: string[] = [];
let handlers: Record<Route, Handler>;
let active = 0;
let peak = 0;

const json = (body: unknown, init?: ResponseInit) =>
  new Response(JSON.stringify(body), init);

/** Never answers; ends only when the caller gives up. */
const hang: Handler = (signal) =>
  new Promise((_, reject) => {
    const keepAlive = setTimeout(() => {}, 30_000);
    signal.addEventListener("abort", () => {
      clearTimeout(keepAlive);
      reject(signal.reason);
    });
  });

const slow =
  (handler: Handler, ms = 20): Handler =>
  async (signal) => {
    await new Promise((resolve) => setTimeout(resolve, ms));
    return handler(signal);
  };

function calendar() {
  return Array.from({ length: 365 }, (_, i) => {
    const date = new Date(Date.UTC(2025, 11, 1 + i)).toISOString().slice(0, 10);
    return `<td data-date="${date}" id="d${i}" data-level="0"></td><tool-tip for="d${i}">No contributions on May 1st.</tool-tip>`;
  }).join("");
}

const repos = Array.from({ length: 10 }, (_, i) => ({
  id: i,
  name: `r${i}`,
  full_name: `u/r${i}`,
  fork: false,
  stargazers_count: 1,
  forks_count: 0,
  language: "TypeScript",
  updated_at: "2026-01-01T00:00:00Z",
  pushed_at: "2026-01-01T00:00:00Z",
}));

const count = (route: Route) => calls.filter((c) => c === route).length;

beforeEach(() => {
  console.log = () => {};
  calls = [];
  urls = [];
  active = peak = 0;
  Object.assign(REQUEST_LIMITS, defaults);
  handlers = {
    profile: () =>
      json({ login: "u", public_repos: 10, created_at: "2020-01-01" }),
    repos: () => json(repos),
    languages: () => json({ TypeScript: 10 }),
    calendar: () => new Response(calendar()),
  };
  globalThis.fetch = (async (input: string, init: RequestInit) => {
    const route: Route = input.includes("/contributions")
      ? "calendar"
      : input.endsWith("/languages")
        ? "languages"
        : input.includes("/repos?")
          ? "repos"
          : "profile";
    calls.push(route);
    urls.push(input);
    if (route === "languages") peak = Math.max(peak, ++active);
    try {
      return await handlers[route](init.signal as AbortSignal);
    } finally {
      if (route === "languages") active--;
    }
  }) as typeof fetch;
});

afterEach(() => {
  globalThis.fetch = realFetch;
  console.log = realLog;
});

// Each test uses its own login, because results are shared between requests.
describe("getAnalysis", () => {
  it("samples by update, so stable popular repositories stay in", async () => {
    await getAnalysis("sampled");
    assert.ok(urls.some((url) => url.endsWith("per_page=100&sort=updated")));
  });

  it("rejects invalid input without any upstream read", async () => {
    for (const input of ["bad name", "", "a".repeat(101), ["u"], undefined]) {
      const result = await getAnalysis(input);
      assert.equal(result.error?.status, 400);
    }
    assert.equal(calls.length, 0);
  });

  it("merges concurrent searches and reuses a complete result", async () => {
    handlers.profile = slow(handlers.profile);
    const [a, b] = await Promise.all([
      getAnalysis("Merged"),
      getAnalysis("@merged"),
    ]);
    assert.equal(a, b);
    assert.ok(a.data);
    assert.equal(a.data.coverage.languageRepos, 10);
    await getAnalysis("merged");
    assert.equal(count("profile"), 1);
    assert.equal(count("calendar"), 1);
    assert.equal(count("languages"), 10);
  });

  it("limits concurrent language reads", async () => {
    handlers.languages = slow(handlers.languages);
    await getAnalysis("languages-limit");
    assert.equal(peak, REQUEST_LIMITS.LANGUAGE_CONCURRENCY);
  });

  it("falls back when the calendar hangs, and does not reuse that", async () => {
    REQUEST_LIMITS.OPTIONAL_MS = 50;
    handlers.calendar = hang;
    const result = await getAnalysis("slow-calendar");
    assert.equal(result.data?.contributions.source, "repository_updates");
    await getAnalysis("slow-calendar");
    assert.equal(count("profile"), 2);
  });

  it("returns the profile when language reads hang", async () => {
    REQUEST_LIMITS.OPTIONAL_MS = 50;
    handlers.languages = hang;
    const result = await getAnalysis("slow-languages");
    assert.equal(result.data?.coverage.languageRepos, 0);
    // Reads not yet started are skipped once the deadline passes.
    assert.equal(count("languages"), REQUEST_LIMITS.LANGUAGE_CONCURRENCY);
  });

  it("gives up on a hanging profile within the deadline", async () => {
    REQUEST_LIMITS.ANALYSIS_MS = 80;
    handlers.profile = hang;
    const started = Date.now();
    const result = await getAnalysis("hanging-profile");
    assert.equal(result.error?.type, "network_error");
    assert.ok(Date.now() - started < 1000);
    assert.equal(count("profile"), 1);
  });

  const limits: [string, ResponseInit][] = [
    [
      "429 with Retry-After",
      { status: 429, headers: { "Retry-After": "120" } },
    ],
    [
      "403 with Retry-After",
      { status: 403, headers: { "Retry-After": "120" } },
    ],
    [
      "403 with no quota left",
      {
        status: 403,
        headers: {
          "X-RateLimit-Remaining": "0",
          "X-RateLimit-Reset": String(Math.floor(Date.now() / 1000) + 119),
        },
      },
    ],
  ];
  limits.forEach(([name, init], index) => {
    it(`reports ${name} as a rate limit without retrying`, async () => {
      handlers.profile = () => json({}, init);
      const result = await getAnalysis(`limited-${index}`);
      assert.equal(result.error?.type, "rate_limit");
      assert.match(result.error?.message ?? "", /in 2 minutes/);
      assert.equal(count("profile"), 1);
    });
  });

  it("does not call an ordinary 403 a rate limit", async () => {
    handlers.profile = () => json({ message: "Forbidden" }, { status: 403 });
    const result = await getAnalysis("forbidden");
    assert.equal(result.error?.type, "server_error");
  });

  it("stops language reads after a rate limit", async () => {
    handlers.languages = () => json({}, { status: 429 });
    const result = await getAnalysis("limited-languages");
    assert.ok(result.data);
    assert.ok(count("languages") <= REQUEST_LIMITS.LANGUAGE_CONCURRENCY);
  });

  it("caps running and queued analyses", async () => {
    handlers.profile = slow(handlers.profile, 100);
    const { ACTIVE_ANALYSES, QUEUED_ANALYSES } = REQUEST_LIMITS;
    const total = ACTIVE_ANALYSES + QUEUED_ANALYSES + 3;
    const results = await Promise.all(
      Array.from({ length: total }, (_, i) => getAnalysis(`crowd-${i}`))
    );
    assert.equal(results.filter((r) => r.error?.status === 503).length, 3);
    assert.equal(results.filter((r) => r.data).length, total - 3);
  });
});

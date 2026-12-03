import assert from "node:assert/strict";
import { describe, it } from "node:test";
import robots from "../app/robots.ts";
import sitemap from "../app/sitemap.ts";
import { SITE_URL } from "../lib/constants/thresholds.ts";

describe("search engine files", () => {
  it("allows crawling and points to the sitemap on the public origin", () => {
    assert.deepEqual(robots(), {
      rules: { userAgent: "*", allow: "/" },
      sitemap: `${SITE_URL}/sitemap.xml`,
    });
  });

  it("lists the home page", () => {
    assert.deepEqual(
      sitemap().map((entry) => entry.url),
      [SITE_URL]
    );
  });
});

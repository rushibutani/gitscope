import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { describe, it } from "node:test";
import { safeWebsiteUrl } from "../lib/utils/url.ts";

const config = createRequire(import.meta.url)("../next.config.js");

describe("safeWebsiteUrl", () => {
  it("keeps HTTP and HTTPS links and completes bare hosts", () => {
    for (const [input, expected] of [
      ["https://example.com/a?b=1", "https://example.com/a?b=1"],
      ["HTTP://Example.com", "http://example.com/"],
      [" example.com ", "https://example.com/"],
      ["example.com:8080/x", "https://example.com:8080/x"],
      ["//example.com", "https://example.com/"],
      ["httpbin.org", "https://httpbin.org/"],
    ]) {
      assert.equal(safeWebsiteUrl(input), expected, input);
    }
  });

  it("refuses other schemes, credentials and text that is not a host", () => {
    for (const input of [
      "javascript:alert(1)",
      "data:text/html,hi",
      "mailto:a@example.com",
      "ftp://example.com",
      "https://github.com@evil.example",
      "me@example.com",
      "not a website",
      "localhost",
      "https://",
      "",
    ]) {
      assert.equal(safeWebsiteUrl(input), undefined, input);
    }
  });
});

describe("response headers", () => {
  it("applies the security headers to every path", async () => {
    assert.equal(config.poweredByHeader, false);
    const [rule] = await config.headers();
    assert.equal(rule.source, "/:path*");
    const headers = new Map<string, string>(
      rule.headers.map((h: { key: string; value: string }) => [h.key, h.value])
    );
    assert.equal(headers.get("X-Content-Type-Options"), "nosniff");
    assert.equal(headers.get("X-Frame-Options"), "DENY");
    assert.equal(headers.has("Content-Security-Policy-Report-Only"), false);
    const policy = headers.get("Content-Security-Policy") ?? "";
    for (const directive of [
      "default-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "frame-ancestors 'none'",
    ]) {
      assert.ok(policy.split("; ").includes(directive), directive);
    }
    assert.doesNotMatch(policy, /unsafe-eval/);
  });
});

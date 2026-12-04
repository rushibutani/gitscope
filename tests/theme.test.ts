import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { runInNewContext } from "node:vm";
import {
  resolveTheme,
  THEME_COLORS,
  THEME_SCRIPT,
  THEME_STORAGE_KEY,
  themeToSave,
  type Theme,
} from "../lib/utils/theme.ts";

describe("theme choice", () => {
  it("follows the system until a theme is saved", () => {
    assert.equal(resolveTheme(null, true), "dark");
    assert.equal(resolveTheme(null, false), "light");
    assert.equal(resolveTheme("purple", false), "light");
    assert.equal(resolveTheme("light", true), "light");
    assert.equal(resolveTheme("dark", false), "dark");
  });

  it("saves only a choice that differs from the system", () => {
    assert.equal(themeToSave("light", true), "light");
    assert.equal(themeToSave("dark", true), null);
    assert.equal(themeToSave("dark", false), "dark");
    assert.equal(themeToSave("light", false), null);
  });
});

describe("script that runs before the first paint", () => {
  function run(saved: string | null | Error, systemDark: boolean) {
    let applied = "";
    runInNewContext(THEME_SCRIPT, {
      localStorage: {
        getItem(key: string) {
          assert.equal(key, THEME_STORAGE_KEY);
          if (saved instanceof Error) throw saved;
          return saved;
        },
      },
      window: { matchMedia: () => ({ matches: systemDark }) },
      document: {
        documentElement: {
          setAttribute(name: string, value: string) {
            assert.equal(name, "data-theme");
            applied = value;
          },
        },
      },
    });
    return applied;
  }

  it("agrees with resolveTheme", () => {
    for (const saved of [null, "light", "dark", "purple"]) {
      for (const systemDark of [true, false]) {
        assert.equal(run(saved, systemDark), resolveTheme(saved, systemDark));
      }
    }
  });

  it("still applies the system theme when storage is blocked", () => {
    assert.equal(run(new Error("blocked"), false), "light");
  });
});

describe("theme contrast", () => {
  const css = readFileSync(
    new URL("../app/globals.css", import.meta.url),
    "utf8"
  );

  function tokens(selector: string) {
    const start = css.indexOf(`${selector} {`);
    assert.ok(start >= 0, selector);
    const block = css.slice(start, css.indexOf("}", start));
    return new Map(
      [...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/g)].map((m) => [
        m[1],
        m[2],
      ])
    );
  }

  const themes: Record<Theme, Map<string, string>> = {
    dark: tokens(":root"),
    light: tokens(':root[data-theme="light"]'),
  };

  function luminance(hex: string) {
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function check(theme: Theme, ink: string, surface: string, minimum: number) {
    const [a, b] = [ink, surface].map((name) => {
      const hex = themes[theme].get(name);
      assert.ok(hex, `${theme} --${name}`);
      return luminance(hex);
    });
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    assert.ok(
      ratio >= minimum,
      `${theme}: --${ink} on --${surface} is ${ratio.toFixed(2)}`
    );
  }

  const surfaces = ["background", "card", "surface-2", "row-hover"];

  for (const theme of ["dark", "light"] as const) {
    it(`keeps ${theme} text readable on every surface`, () => {
      for (const surface of surfaces) {
        for (const ink of [
          "foreground",
          "muted",
          "primary",
          "primary-hover",
          "warning",
          "danger",
        ]) {
          check(theme, ink, surface, 4.5);
        }
      }
      check(theme, "primary", "accent-bg", 4.5);
      check(theme, "on-primary", "primary", 4.5);
      check(theme, "on-primary", "primary-hover", 4.5);
    });

    it(`keeps ${theme} tile text readable`, () => {
      for (const tile of ["yellow", "mint", "lilac"]) {
        check(theme, "tile-ink", `tile-${tile}`, 4.5);
      }
      check(theme, "tile-on-blue", "tile-blue", 4.5);
      check(theme, "tile-on-dark", "tile-dark", 4.5);
    });

    it(`keeps ${theme} input borders visible`, () => {
      for (const surface of surfaces) {
        check(theme, "control-border", surface, 3);
      }
    });

    it(`matches the ${theme} browser toolbar to the page`, () => {
      assert.equal(themes[theme].get("background"), THEME_COLORS[theme]);
    });
  }

  it("defines the same colors in both themes", () => {
    assert.deepEqual(
      [...themes.light.keys()].sort(),
      [...themes.dark.keys()].sort()
    );
  });
});

"use client";

import { useEffect, useSyncExternalStore } from "react";
import {
  DARK_QUERY,
  resolveTheme,
  THEME_COLORS,
  THEME_STORAGE_KEY,
  themeToSave,
  type Theme,
} from "../../lib/utils/theme";
import { MoonIcon, SunIcon } from "../ui";

/** `data-theme` on <html> is the source of truth for what is showing. */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function currentTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function savedTheme() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    // Storage can be blocked; the system theme still works.
    return null;
  }
}

function saveTheme(theme: Theme | null) {
  try {
    if (theme) localStorage.setItem(THEME_STORAGE_KEY, theme);
    else localStorage.removeItem(THEME_STORAGE_KEY);
  } catch {
    // The choice then lasts until the page is reloaded.
  }
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((meta) => meta.setAttribute("content", THEME_COLORS[theme]));
}

export default function ThemeToggle({
  className = "",
}: {
  className?: string;
}) {
  const theme = useSyncExternalStore<Theme>(
    subscribe,
    currentTheme,
    () => "dark"
  );

  // Follow a change to the system theme, or a choice made in another tab.
  useEffect(() => {
    const system = window.matchMedia(DARK_QUERY);
    const sync = () => applyTheme(resolveTheme(savedTheme(), system.matches));
    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY) sync();
    };
    sync();
    system.addEventListener("change", sync);
    window.addEventListener("storage", onStorage);
    return () => {
      system.removeEventListener("change", sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const next: Theme = theme === "dark" ? "light" : "dark";

  function toggle() {
    saveTheme(themeToSave(next, window.matchMedia(DARK_QUERY).matches));
    // Cross-fade where supported, unless the reader asked for less motion.
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!reduced && "startViewTransition" in document) {
      document.startViewTransition(() => applyTheme(next));
    } else applyTheme(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={`header-button w-11 ${className}`}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
    >
      {/* CSS picks the icon, so it is right before React takes over. */}
      <SunIcon className="hidden dark:block" />
      <MoonIcon className="block dark:hidden" />
    </button>
  );
}

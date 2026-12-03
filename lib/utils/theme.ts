export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "gitscope-theme";
export const DARK_QUERY = "(prefers-color-scheme: dark)";

/** The page background of each theme, for the browser's own toolbar. */
export const THEME_COLORS: Record<Theme, string> = {
  light: "#f6f8fa",
  dark: "#090c10",
};

/** A saved choice wins; anything else follows the system. */
export function resolveTheme(saved: unknown, systemDark: boolean): Theme {
  if (saved === "light" || saved === "dark") return saved;
  return systemDark ? "dark" : "light";
}

/**
 * What to save after the reader picks a theme. Picking the system's own theme
 * saves nothing, so the page goes back to following the system.
 */
export function themeToSave(chosen: Theme, systemDark: boolean): Theme | null {
  return chosen === resolveTheme(null, systemDark) ? null : chosen;
}

/**
 * Runs in <head> before the first paint, so the wrong theme never flashes. It
 * repeats `resolveTheme` because nothing can be imported that early.
 */
export const THEME_SCRIPT = `(function(){var s=null;try{s=localStorage.getItem("${THEME_STORAGE_KEY}")}catch(e){}var t=s==="light"||s==="dark"?s:window.matchMedia("${DARK_QUERY}").matches?"dark":"light";document.documentElement.setAttribute("data-theme",t)})()`;

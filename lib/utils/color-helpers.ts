/**
 * Get contribution level color for heatmap. The shades follow the theme.
 */
export function getLevelColor(level: 0 | 1 | 2 | 3 | 4): string {
  return `var(--heat-${level})`;
}

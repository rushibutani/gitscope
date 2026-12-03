const PAGE = 10;

/** The option a navigation key moves to, or null for any other key. */
export function optionForKey(key: string, index: number, count: number) {
  const targets: Record<string, number> = {
    ArrowUp: index - 1,
    ArrowDown: index + 1,
    PageUp: index - PAGE,
    PageDown: index + PAGE,
    Home: 0,
    End: count - 1,
  };
  const target = targets[key];
  if (target === undefined) return null;
  return Math.max(0, Math.min(count - 1, target));
}

/**
 * Type-ahead, as a native select does it. Repeating one letter steps through
 * the options that start with it. Returns -1 when nothing matches.
 */
export function matchOption(labels: string[], typed: string, current: number) {
  const text = typed.toLowerCase();
  const repeated = [...text].every((letter) => letter === text[0]);
  const query = repeated ? text[0] : text;
  // A single letter moves on; a longer word may keep the current option.
  const start = repeated ? current + 1 : current;
  for (let step = 0; step < labels.length; step++) {
    const index = (start + step) % labels.length;
    if (labels[index].toLowerCase().startsWith(query)) return index;
  }
  return -1;
}

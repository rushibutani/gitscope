const USERNAME = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

export function normalizeUsername(value: string) {
  return value.trim().replace(/^@+/, "");
}

/** The normalized login, or null for anything that is not a valid one. */
export function parseUsername(input: unknown): string | null {
  if (typeof input !== "string" || input.length > 100) return null;
  const username = normalizeUsername(input);
  return USERNAME.test(username) ? username : null;
}

import type { RepositoryDisplay } from "../../types/github";

/** The most common languages among the repositories, most frequent first. */
export function topLanguages(
  repositories: RepositoryDisplay[],
  limit = 6
): string[] {
  const counts = new Map<string, number>();
  for (const { language } of repositories) {
    if (language === "Unknown") continue;
    counts.set(language, (counts.get(language) ?? 0) + 1);
  }
  return [...counts]
    .sort(([a, x], [b, y]) => y - x || a.localeCompare(b))
    .slice(0, limit)
    .map(([language]) => language);
}

/** Matches the language chip, if one is chosen, and the typed text. */
export function filterRepositories(
  repositories: RepositoryDisplay[],
  query: string,
  language: string | null
): RepositoryDisplay[] {
  const needle = query.trim().toLowerCase();
  return repositories.filter(
    (repo) =>
      (!language || repo.language === language) &&
      (!needle ||
        [repo.name, repo.description, repo.language].some((value) =>
          value.toLowerCase().includes(needle)
        ))
  );
}

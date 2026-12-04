import type { RepositoryDisplay } from "../../types/github";
import { pickHighlights } from "../../lib/utils/highlights";
import { ExternalLinkIcon } from "../ui";

const COLUMNS = ["", "md:grid-cols-1", "md:grid-cols-2", "md:grid-cols-3"];
const TONES: Record<string, string> = {
  "Most starred": "tile-yellow",
  "Most forked": "tile-mint",
  "Latest push": "tile-lilac",
};

export default function RepositoryHighlights({
  repositories,
}: {
  repositories: RepositoryDisplay[];
}) {
  const highlights = pickHighlights(repositories);
  if (!highlights.length) return null;

  return (
    <section aria-labelledby="highlights-heading" className="pt-6">
      <h2 id="highlights-heading" className="section-title">
        Worth opening
      </h2>
      <p className="mt-1.5 text-sm text-muted">
        Standouts by stars, forks and latest push among their original
        repositories.
      </p>
      <div className={`mt-5 grid gap-4 ${COLUMNS[highlights.length]}`}>
        {highlights.map(({ label, repo, stat }) => (
          <a
            key={label}
            href={repo.url}
            target="_blank"
            rel="noreferrer"
            className="highlight-card reveal"
          >
            <span
              className={`self-start rounded-full px-3.5 py-1.5 text-xs font-bold ${TONES[label]}`}
            >
              {label}
            </span>
            <strong className="display mt-8 flex min-w-0 items-center gap-2 text-2xl">
              <span className="truncate" title={repo.name}>
                {repo.name}
              </span>
              <ExternalLinkIcon className="shrink-0" />
            </strong>
            <span className="mt-2 line-clamp-2 flex-1 break-words text-sm leading-6 text-muted">
              {repo.description}
            </span>
            <span className="mt-4 text-sm font-semibold">{stat}</span>
          </a>
        ))}
      </div>
    </section>
  );
}

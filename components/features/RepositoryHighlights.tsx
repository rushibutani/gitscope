import type { RepositoryDisplay } from "../../types/github";
import { pickHighlights } from "../../lib/utils/highlights";
import { ExternalLinkIcon } from "../ui";

const COLUMNS = ["", "md:grid-cols-1", "md:grid-cols-2", "md:grid-cols-3"];

export default function RepositoryHighlights({
  repositories,
}: {
  repositories: RepositoryDisplay[];
}) {
  const highlights = pickHighlights(repositories);
  if (!highlights.length) return null;

  return (
    <section aria-labelledby="highlights-heading">
      <h2
        id="highlights-heading"
        className="text-xl font-semibold tracking-tight"
      >
        Repository Highlights
      </h2>
      <p className="mt-1.5 text-sm text-muted">
        Leaders by stars, forks, and recent updates among the analyzed
        repositories.
      </p>
      <div
        className={`mt-6 grid border-y border-border ${COLUMNS[highlights.length]}`}
      >
        {highlights.map(({ label, repo, stat }, index) => (
          <a
            key={label}
            href={repo.url}
            target="_blank"
            rel="noreferrer"
            className={`highlight-row ${index ? "md:border-l md:border-border" : ""}`}
          >
            <span className="text-xs text-muted">{label}</span>
            <strong className="mt-5 flex min-w-0 items-center gap-2 font-mono text-sm font-medium">
              <span className="truncate" title={repo.name}>
                {repo.name}
              </span>
              <ExternalLinkIcon className="shrink-0" />
            </strong>
            <span className="mt-2 text-xs text-muted">{stat}</span>
          </a>
        ))}
      </div>
    </section>
  );
}

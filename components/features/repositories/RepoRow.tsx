import type { RepositoryDisplay } from "../../../types/github";
import { formatCompactNumber } from "../../../lib/utils/formatting";
import { ExternalLinkIcon } from "../../ui";

/** On small screens the headings are hidden, so each value names itself. */
function CellLabel({ children }: { children: string }) {
  return <span className="mr-1 md:hidden">{children}: </span>;
}

const CELL =
  "mr-4 mt-3 inline-block text-xs text-muted md:mr-0 md:mt-0 md:table-cell md:px-2 md:py-5 md:align-middle md:last:pr-5";
const NUMBER = `${CELL} font-mono tabular-nums md:text-right`;

export default function RepoRow({ repo }: { repo: RepositoryDisplay }) {
  return (
    <tr
      role="row"
      className="block px-4 py-5 transition-colors duration-150 hover:bg-row-hover md:table-row md:p-0"
    >
      <th
        role="rowheader"
        scope="row"
        className="block min-w-0 text-left font-normal md:table-cell md:py-5 md:pl-5 md:pr-2 md:align-middle"
      >
        <a
          href={repo.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${repo.name} repository on GitHub (opens in a new tab)`}
          className="focus-ring inline-flex min-h-6 max-w-full items-center gap-2 rounded font-mono text-[15px] font-medium hover:text-primary"
        >
          <span className="truncate" title={repo.name}>
            {repo.name}
          </span>
          <ExternalLinkIcon className="shrink-0" />
        </a>
        <p className="mt-2 line-clamp-2 break-words text-[13px] leading-5 text-muted">
          {repo.description}
        </p>
      </th>
      <td role="cell" className={CELL}>
        <CellLabel>Language</CellLabel>
        <span className="inline-flex items-center gap-2">
          <span
            className="swatch h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: repo.languageColor }}
            aria-hidden="true"
          />
          {repo.language === "Unknown" ? "Not specified" : repo.language}
        </span>
      </td>
      <td
        role="cell"
        className={NUMBER}
        title={`${repo.stars.toLocaleString("en-US")} stars`}
      >
        <CellLabel>Stars</CellLabel>
        {formatCompactNumber(repo.stars)}
      </td>
      <td
        role="cell"
        className={NUMBER}
        title={`${repo.forks.toLocaleString("en-US")} forks`}
      >
        <CellLabel>Forks</CellLabel>
        {formatCompactNumber(repo.forks)}
      </td>
      <td role="cell" className={`${CELL} md:text-right`}>
        <CellLabel>Last push</CellLabel>
        {repo.pushedAt}
      </td>
    </tr>
  );
}

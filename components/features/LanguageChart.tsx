"use client";

import { useState } from "react";
import type { AnalysisCoverage, LanguageStats } from "../../types/github";
import { languageNote } from "../../lib/utils/coverage";
import { formatBytes } from "../../lib/utils/formatting";

const INITIAL_LANGUAGE_COUNT = 5;

export default function LanguageChart({
  languages,
  coverage,
}: {
  languages: LanguageStats[];
  coverage: AnalysisCoverage;
}) {
  const [expanded, setExpanded] = useState(false);
  const rows = expanded
    ? languages
    : languages.slice(0, INITIAL_LANGUAGE_COUNT);
  const remaining = Math.max(0, languages.length - INITIAL_LANGUAGE_COUNT);

  return (
    <section aria-labelledby="technology-heading" className="panel panel-body">
      <h2 id="technology-heading" className="section-title">
        Languages
      </h2>
      <p className="mt-1.5 text-sm text-muted">{languageNote(coverage)}</p>
      {!languages.length ? (
        <p className="mt-6 border-t border-border pt-6 text-sm text-muted">
          {coverage.languageRepos
            ? "These repositories contain no detected code."
            : "Language data is unavailable right now. Try again later."}
        </p>
      ) : (
        <>
          {/* Every language's share in one bar. The list below names them. */}
          <div
            aria-hidden="true"
            className="grow-x mt-6 flex h-9 gap-0.5 overflow-hidden rounded-full bg-surface-2"
          >
            {languages.map((language) => (
              <span
                key={language.language}
                className="swatch h-full min-w-[3px]"
                style={{
                  flex: `${language.percentage} 1 0%`,
                  backgroundColor: language.color,
                }}
              />
            ))}
          </div>
          <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
            {rows.map((language) => (
              <li
                key={language.language}
                className="flex items-center justify-between gap-3 border-b border-border py-3 text-sm"
                title={`${language.language}: ${formatBytes(language.bytes)}`}
              >
                <span className="flex min-w-0 items-center gap-2.5 font-medium">
                  <span
                    className="swatch h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: language.color }}
                    aria-hidden="true"
                  />
                  <span className="break-words">{language.language}</span>
                </span>
                <span className="font-mono text-xs text-muted">
                  {language.percentage.toFixed(1)}%
                </span>
              </li>
            ))}
          </ul>
          {remaining > 0 && (
            <button
              type="button"
              className="focus-ring mt-6 min-h-11 rounded text-sm font-medium text-primary hover:text-primary-hover"
              onClick={() => setExpanded((value) => !value)}
              aria-expanded={expanded}
            >
              {expanded
                ? "Show fewer languages"
                : `View ${remaining} more language${remaining === 1 ? "" : "s"}`}
            </button>
          )}
          <p className="sr-only">
            {languages
              .map(
                (language) =>
                  `${language.language} ${language.percentage.toFixed(1)} percent`
              )
              .join(", ")}
          </p>
        </>
      )}
    </section>
  );
}

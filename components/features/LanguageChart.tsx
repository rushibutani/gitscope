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
  const primary = languages[0];
  const rows = expanded
    ? languages
    : languages.slice(0, INITIAL_LANGUAGE_COUNT);
  const remaining = Math.max(0, languages.length - INITIAL_LANGUAGE_COUNT);

  return (
    <section aria-labelledby="technology-heading" className="panel panel-body">
      <h2 id="technology-heading" className="section-title">
        Technology Profile
      </h2>
      <p className="mt-1.5 text-sm text-muted">{languageNote(coverage)}</p>
      {!primary ? (
        <p className="mt-6 border-t border-border pt-6 text-sm text-muted">
          {coverage.languageRepos
            ? "These repositories contain no detected code."
            : "Language data is unavailable right now. Try again later."}
        </p>
      ) : (
        <>
          <div className="mt-6 flex items-end justify-between gap-4 border-y border-border py-5">
            <div className="min-w-0">
              <span className="text-xs uppercase tracking-wider text-muted">
                Primary language
              </span>
              <p className="mt-2 break-words font-mono text-2xl font-semibold">
                {primary.language}
              </p>
            </div>
            <p className="text-right text-sm text-muted">
              <strong className="block font-mono text-lg text-foreground">
                {primary.percentage.toFixed(1)}%
              </strong>
              of analyzed code
            </p>
          </div>
          <div className="mt-6 space-y-5">
            {rows.map((language) => (
              <div
                key={language.language}
                title={`${language.language}: ${formatBytes(language.bytes)}`}
              >
                <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                  <span className="flex min-w-0 items-center gap-2 font-mono">
                    <span
                      className="swatch h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: language.color }}
                      aria-hidden="true"
                    />
                    {language.language}
                  </span>
                  <span className="font-mono text-xs text-muted">
                    {language.percentage.toFixed(1)}%
                  </span>
                </div>
                <div className="relative h-2 rounded-full bg-surface-2">
                  <div
                    className="swatch h-full rounded-full"
                    style={{
                      width: `${language.percentage}%`,
                      backgroundColor: language.color,
                    }}
                  />
                  {language.percentage > 0 && language.percentage < 1 && (
                    <span
                      className="swatch absolute left-0 top-1/2 h-3 w-1 -translate-y-1/2 rounded-full"
                      style={{ backgroundColor: language.color }}
                      aria-hidden="true"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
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

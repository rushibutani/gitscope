"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error to error reporting service
    console.error("Application error:", error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div
        role="alert"
        className="panel w-full max-w-md px-6 py-12 text-center"
      >
        <p className="eyebrow">Unexpected error</p>
        <h1 className="display mt-4 text-3xl sm:text-4xl">
          Something went wrong
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          An unexpected error occurred. This might be temporary - try refreshing
          the page or searching for a different user.
        </p>

        {process.env.NODE_ENV === "development" && (
          <p className="mt-5 break-all rounded-xl border border-border bg-surface-2 p-4 text-left font-mono text-xs text-danger">
            {error.message}
          </p>
        )}

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={reset} className="primary-button">
            Try again
          </button>
          <Link href="/" className="secondary-button">
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}

import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="enter panel w-full max-w-md px-6 py-12 text-center">
        <p className="eyebrow">Error 404</p>
        <h1 className="display mt-4 text-3xl sm:text-4xl">
          This page wandered off
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Check the address, or head home and search for a profile.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="primary-button">
            Back to home
          </Link>
          <Link href="/?user=torvalds" className="secondary-button">
            See an example
          </Link>
        </div>
      </div>
    </main>
  );
}

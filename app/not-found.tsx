import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="panel w-full max-w-md px-6 py-12 text-center">
        <p className="eyebrow">Error 404</p>
        <h1 className="display mt-4 text-3xl sm:text-4xl">Page not found</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/" className="primary-button">
            Go home
          </Link>
          <Link href="/?user=torvalds" className="secondary-button">
            View example
          </Link>
        </div>
      </div>
    </main>
  );
}

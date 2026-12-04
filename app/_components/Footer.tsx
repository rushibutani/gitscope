export default function Footer() {
  return (
    <footer className="mt-14 border-t border-border">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-7 text-xs text-muted sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <strong className="font-semibold text-foreground">GitScope</strong>
          <span className="ml-3">Built on public GitHub data.</span>
        </div>
        <div className="flex flex-wrap gap-4">
          <a
            className="focus-ring inline-flex min-h-6 items-center rounded transition-colors hover:text-foreground"
            href="https://docs.github.com/en/rest"
            target="_blank"
            rel="noreferrer"
          >
            GitHub API docs
          </a>
          <span>Not affiliated with GitHub.</span>
        </div>
      </div>
    </footer>
  );
}

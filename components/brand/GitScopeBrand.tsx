import GitScopeLogo from "./GitScopeLogo";

export default function GitScopeBrand() {
  return (
    <span className="flex shrink-0 items-center gap-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-border bg-card text-foreground">
        <GitScopeLogo className="h-7 w-7" />
      </span>
      <span className="min-w-max">
        <span className="display block whitespace-nowrap text-lg leading-tight">
          <span>Git</span>
          <span className="text-primary">Scope</span>
        </span>
        <span className="hidden whitespace-nowrap text-[10px] uppercase tracking-[.16em] text-muted min-[360px]:block">
          Profiles made clear
        </span>
      </span>
    </span>
  );
}

import { useId } from "react";
import { SearchIcon, SpinnerIcon } from "../ui";

export interface ProfileSearchFormProps {
  value: string;
  setValue: (value: string) => void;
  submit: (value?: string) => void;
  loading: boolean;
  validation: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

/**
 * The landing page mounts this twice (hero and header). Only the active one
 * should receive `inputRef` and `validation`; the other must be made inert
 * while it is out of view.
 */
export default function ProfileSearchForm({
  value,
  setValue,
  submit,
  loading,
  validation,
  inputRef,
  compact,
}: ProfileSearchFormProps & { compact?: boolean }) {
  const errorId = useId();

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className={`search-form ${compact ? "md:max-w-[520px]" : "max-w-2xl"}`}
    >
      <div className="relative min-w-0 flex-1">
        {compact ? (
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        ) : (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 border-r border-border pr-3 font-mono text-xs text-muted">
            github.com/
          </span>
        )}
        <input
          ref={inputRef}
          name="github-username"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          disabled={loading}
          aria-invalid={!!validation}
          aria-describedby={validation ? errorId : undefined}
          aria-label="GitHub username"
          autoCapitalize="none"
          autoComplete="on"
          spellCheck={false}
          placeholder={compact ? "Search a username" : "username"}
          className={`search-input ${compact ? "pl-9" : "h-12 pl-[118px] shadow-[var(--shadow)]"}`}
        />
      </div>
      <button
        className={`primary-button min-w-[142px] ${compact ? "" : "min-h-12"}`}
        disabled={loading}
        type="submit"
      >
        {loading ? (
          <>
            <SpinnerIcon /> Loading…
          </>
        ) : (
          "Explore profile"
        )}
      </button>
      {validation && (
        <p
          id={errorId}
          role="alert"
          className="basis-full text-left text-xs text-danger"
        >
          {validation}
        </p>
      )}
    </form>
  );
}

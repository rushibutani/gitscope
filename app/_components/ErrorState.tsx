import type { ApiError } from "../../types/github";

function describe(error: ApiError, username: string) {
  switch (error.type) {
    case "not_found":
      return [
        "We couldn’t find that profile",
        `There’s no public GitHub profile for @${username}. Check the spelling and try again.`,
      ];
    case "rate_limit":
      return ["Time for a short break", error.message];
    case "network_error":
      return [
        "The connection dropped",
        "We couldn’t load this profile. Check your connection and try again.",
      ];
    default:
      return [
        "That didn’t work",
        "We couldn’t load this profile just now. Please try again.",
      ];
  }
}

export default function ErrorState({
  error,
  username,
  retry,
  focusSearch,
}: {
  error: ApiError;
  username: string;
  retry: () => void;
  focusSearch: () => void;
}) {
  const [title, detail] = describe(error, username);

  return (
    <section
      role="alert"
      className="enter panel mx-auto max-w-xl px-6 py-14 text-center"
    >
      <span
        aria-hidden="true"
        className={`tile-value mx-auto mb-6 grid h-16 w-16 place-items-center rounded-3xl !text-3xl ${error.type === "not_found" ? "tile-lilac" : "tile-yellow"}`}
      >
        {error.type === "not_found" ? "?" : "!"}
      </span>
      <p className="eyebrow">Profile unavailable</p>
      <h1 className="display mt-4 text-3xl sm:text-4xl">{title}</h1>
      <p className="mt-3 break-words text-sm leading-6 text-muted">{detail}</p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          className="secondary-button"
          onClick={focusSearch}
        >
          Search another username
        </button>
        {error.type !== "not_found" && (
          <button type="button" className="primary-button" onClick={retry}>
            Try again
          </button>
        )}
      </div>
    </section>
  );
}

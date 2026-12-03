import type { ContributionDay } from "../../types/github";

/**
 * Full-size controls for picking a calendar day. The calendar's cells are too
 * small to hit precisely by touch.
 */
export default function DaySelector({
  days,
  index,
  onSelect,
}: {
  days: ContributionDay[];
  /** The selected day's position, or the most recent day's before any choice. */
  index: number;
  onSelect: (index: number) => void;
}) {
  if (!days.length) return null;
  const first = index <= 0;
  const last = index >= days.length - 1;
  // `aria-disabled` rather than `disabled`, so focus stays put at either end.
  const button =
    "secondary-button flex-1 px-3 sm:flex-none aria-disabled:cursor-not-allowed aria-disabled:opacity-55";

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <button
        type="button"
        className={button}
        aria-disabled={first}
        onClick={() => !first && onSelect(index - 1)}
      >
        <span aria-hidden="true">←&nbsp;</span>Previous day
      </button>
      <label className="order-first w-full sm:order-none sm:w-auto">
        <span className="sr-only">Show a day</span>
        <input
          type="date"
          className="control-input sm:w-auto"
          min={days[0].date}
          max={days[days.length - 1].date}
          value={days[index]?.date ?? ""}
          onChange={(event) => {
            // Partly typed or out-of-range dates match no day and change nothing.
            const found = days.findIndex(
              (day) => day.date === event.target.value
            );
            if (found >= 0) onSelect(found);
          }}
        />
      </label>
      <button
        type="button"
        className={button}
        aria-disabled={last}
        onClick={() => !last && onSelect(index + 1)}
      >
        Next day<span aria-hidden="true">&nbsp;→</span>
      </button>
    </div>
  );
}

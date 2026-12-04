import type { ContributionDay } from "../../types/github";
import DatePicker from "../ui/DatePicker";

/**
 * Full-size controls for picking a calendar day. The calendar's cells are too
 * small to hit precisely by touch.
 */
export default function DaySelector({
  days,
  labels,
  index,
  onSelect,
}: {
  days: ContributionDay[];
  /** Each day's spoken description, in the same order. */
  labels: string[];
  /** The selected day's position, or the most recent day's before any choice. */
  index: number;
  onSelect: (index: number) => void;
}) {
  if (!days.length) return null;
  const first = index <= 0;
  const last = index >= days.length - 1;
  const pickable = new Map(
    days.map((day, i) => [
      day.date,
      { label: labels[i], marked: day.count > 0 },
    ])
  );
  // `aria-disabled` rather than `disabled`, so focus stays put at either end.
  const button =
    "secondary-button flex-1 whitespace-nowrap px-2 sm:flex-none sm:px-3 aria-disabled:cursor-not-allowed aria-disabled:opacity-55";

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
      <div className="order-first w-full sm:order-none sm:w-56">
        <DatePicker
          label="Show a day"
          value={days[index]?.date ?? days[days.length - 1].date}
          min={days[0].date}
          max={days[days.length - 1].date}
          days={pickable}
          onChange={(date) => {
            const found = days.findIndex((day) => day.date === date);
            if (found >= 0) onSelect(found);
          }}
        />
      </div>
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

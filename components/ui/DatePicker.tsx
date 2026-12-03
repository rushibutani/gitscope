"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  addMonths,
  clampDay,
  dayForKey,
  monthOf,
  monthWeeks,
} from "../../lib/utils/date-grid";
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "./Icon";

export interface PickableDay {
  /** The full spoken description of the day. */
  label: string;
  /** Marked with a dot. */
  marked: boolean;
}

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const shortDate = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
const monthName = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);

/** Below this width the picker is a sheet at the bottom of the screen. */
const POPOVER_QUERY = "(min-width: 640px)";
const GAP = 8;

/**
 * Below the trigger, else above it, else to one side, so that the trigger stays
 * visible whenever the screen has room.
 */
function place(dialog: HTMLDialogElement, trigger: HTMLElement) {
  if (!window.matchMedia(POPOVER_QUERY).matches) {
    dialog.style.left = dialog.style.top = "";
    return;
  }
  const anchor = trigger.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = dialog;
  const maxLeft = document.documentElement.clientWidth - width - GAP;
  const maxTop = window.innerHeight - height - GAP;
  const clamp = (value: number, max: number) =>
    Math.max(GAP, Math.min(value, max));

  let left = clamp(anchor.left, maxLeft);
  let top = anchor.bottom + GAP;
  if (top > maxTop) {
    top = anchor.top - height - GAP;
    if (top < GAP) {
      top = clamp(anchor.top + anchor.height / 2 - height / 2, maxTop);
      const right = anchor.right + GAP;
      left = clamp(
        right <= maxLeft ? right : anchor.left - width - GAP,
        maxLeft
      );
    }
  }
  dialog.style.left = `${left}px`;
  dialog.style.top = `${top}px`;
}

/**
 * A themed date picker: a native date input's popup can't be styled, and some
 * mobile browsers draw it with a plain arrow for an icon. The calendar is an
 * ARIA grid in a modal dialog, which traps focus and closes on Escape.
 */
export default function DatePicker({
  label,
  value,
  min,
  max,
  days,
  onChange,
}: {
  label: string;
  value: string;
  min: string;
  max: string;
  /** The days that can be picked, by date. */
  days: Map<string, PickableDay>;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  /** The day with the grid's Tab stop; its month is the one shown. */
  const [cursor, setCursor] = useState(value);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const focusCursor = useRef(false);
  const month = monthOf(cursor);
  const firstMonth = month <= monthOf(min);
  const lastMonth = month >= monthOf(max);

  function show() {
    setCursor(clampDay(value, min, max));
    focusCursor.current = true;
    setOpen(true);
  }

  function close() {
    dialogRef.current?.close();
    setOpen(false);
    triggerRef.current?.focus();
  }

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const trigger = triggerRef.current;
    if (!open || !dialog || !trigger) return;
    if (!dialog.open) dialog.showModal();
    const reposition = () => place(dialog, trigger);
    reposition();
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    return () => {
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
  }, [open]);

  // Focus follows the cursor after a key press, not after a month button.
  useEffect(() => {
    if (!open || !focusCursor.current) return;
    focusCursor.current = false;
    dialogRef.current
      ?.querySelector<HTMLButtonElement>(`[data-date="${cursor}"]`)
      ?.focus();
  }, [open, cursor]);

  function onGridKeyDown(event: KeyboardEvent) {
    const next = dayForKey(event.key, cursor, min, max);
    if (next === null) return;
    event.preventDefault();
    focusCursor.current = true;
    setCursor(next);
  }

  function showMonth(step: -1 | 1) {
    setCursor(clampDay(addMonths(cursor, step), min, max));
  }

  const monthButton =
    "header-button h-10 w-10 aria-disabled:cursor-not-allowed aria-disabled:opacity-40";

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${label}: ${shortDate.format(utc(value))}`}
        className="control-input flex cursor-pointer items-center justify-between gap-3 pr-3.5 text-left"
        onClick={show}
      >
        <span className="whitespace-nowrap">
          {shortDate.format(utc(value))}
        </span>
        <CalendarIcon size={18} className="shrink-0 text-muted" />
      </button>

      {open && (
        <dialog
          ref={dialogRef}
          aria-label={label}
          className="date-dialog popover"
          // The browser can close it without asking, e.g. Android's back gesture.
          onClose={() => setOpen(false)}
          onCancel={(event) => {
            event.preventDefault();
            close();
          }}
          // A click on the dialog element itself is a click on the backdrop.
          onClick={(event) => event.target === event.currentTarget && close()}
          // Page-wide shortcuts, such as "/", don't apply inside the dialog.
          onKeyDown={(event) => event.stopPropagation()}
        >
          <div className="p-4">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                className={monthButton}
                aria-label="Previous month"
                aria-disabled={firstMonth}
                onClick={() => !firstMonth && showMonth(-1)}
              >
                <ChevronLeftIcon />
              </button>
              <h3
                id={`${id}-month`}
                aria-live="polite"
                className="text-sm font-semibold"
              >
                {monthName.format(utc(`${month}-01`))}
              </h3>
              <button
                type="button"
                className={monthButton}
                aria-label="Next month"
                aria-disabled={lastMonth}
                onClick={() => !lastMonth && showMonth(1)}
              >
                <ChevronRightIcon />
              </button>
            </div>

            <table
              role="grid"
              aria-labelledby={`${id}-month`}
              className="mt-3 w-full table-fixed border-collapse text-center"
              onKeyDown={onGridKeyDown}
            >
              <thead>
                <tr>
                  {WEEKDAYS.map((weekday) => (
                    <th
                      key={weekday}
                      scope="col"
                      abbr={weekday}
                      className="pb-1 text-[11px] font-medium text-muted"
                    >
                      <span aria-hidden="true">{weekday.slice(0, 2)}</span>
                      <span className="sr-only">{weekday}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {monthWeeks(month).map((week, row) => (
                  <tr key={row}>
                    {week.map((date, column) => {
                      if (!date) {
                        return <td key={column} className="h-10 p-0" />;
                      }
                      const day = days.get(date);
                      const number = Number(date.slice(8));
                      return (
                        <td
                          key={column}
                          className="h-10 p-0"
                          aria-selected={date === value}
                        >
                          <button
                            type="button"
                            data-date={date}
                            disabled={!day}
                            tabIndex={date === cursor ? 0 : -1}
                            aria-label={day?.label}
                            className="calendar-day"
                            onClick={() => {
                              onChange(date);
                              close();
                            }}
                          >
                            {number}
                            {day?.marked && (
                              <span
                                aria-hidden="true"
                                className="calendar-dot"
                              />
                            )}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="mt-2 flex items-center gap-2 text-[11px] text-muted">
              <span
                aria-hidden="true"
                className="h-1 w-1 rounded-full bg-primary"
              />
              A dot marks a day with activity
            </p>
            <div className="mt-3 flex justify-between gap-2 border-t border-border pt-3">
              <button
                type="button"
                className="secondary-button px-4"
                onClick={() => {
                  onChange(max);
                  close();
                }}
              >
                Latest day
              </button>
              <button
                type="button"
                className="secondary-button px-4"
                onClick={close}
              >
                Close
              </button>
            </div>
          </div>
        </dialog>
      )}
    </>
  );
}

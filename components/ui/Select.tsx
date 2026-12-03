"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { matchOption, optionForKey } from "../../lib/utils/listbox";
import { CheckIcon, ChevronDownIcon } from "./Icon";

export interface SelectOption {
  value: string;
  label: string;
}

/** The gap kept between the list and the button, plus the screen edge. */
const EDGE = 16;

/** How long typed letters are joined into one search. */
const TYPING_PAUSE_MS = 600;

/**
 * A themed dropdown following the ARIA "select-only combobox" pattern: a native
 * select's option list can't be styled. Focus stays on the button, and
 * `aria-activedescendant` points at the highlighted option.
 */
export default function Select({
  label,
  value,
  options,
  onChange,
  className = "",
}: {
  /** The accessible name; the button itself shows the chosen option. */
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  className?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [above, setAbove] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });

  const selected = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  );
  const optionId = (index: number) => `${id}-option-${index}`;

  function show(index = selected) {
    setActive(index);
    setOpen(true);
  }

  function choose(index: number) {
    setOpen(false);
    if (options[index].value !== value) onChange(options[index].value);
  }

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Open towards the side with room, and never taller than that room.
  useLayoutEffect(() => {
    const button = buttonRef.current;
    const list = listRef.current;
    if (!open || !button || !list) return;
    list.style.maxHeight = "";
    const box = button.getBoundingClientRect();
    const below = window.innerHeight - box.bottom - EDGE;
    const upward = below < list.offsetHeight && box.top - EDGE > below;
    const room = upward ? box.top - EDGE : below;
    list.style.maxHeight = `${Math.min(list.offsetHeight, room)}px`;
    setAbove(upward);
  }, [open]);

  // Keep the highlighted option in view without scrolling the page.
  useLayoutEffect(() => {
    const list = listRef.current;
    const option = list?.children[active] as HTMLElement | undefined;
    if (!open || !list || !option) return;
    if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop;
    const bottom = option.offsetTop + option.offsetHeight;
    if (bottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = bottom - list.clientHeight;
    }
  }, [open, active]);

  function typeAhead(letter: string) {
    const now = Date.now();
    const previous =
      now - typed.current.at < TYPING_PAUSE_MS ? typed.current.text : "";
    typed.current = { text: previous + letter, at: now };
    const found = matchOption(
      options.map((option) => option.label),
      typed.current.text,
      open ? active : selected
    );
    if (found >= 0) show(found);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const { key } = event;
    if (event.ctrlKey || event.metaKey) return;
    const printable = key.length === 1 && key !== " ";

    if (!open) {
      if (["Enter", " ", "ArrowDown", "ArrowUp"].includes(key)) show();
      else if (key === "Home") show(0);
      else if (key === "End") show(options.length - 1);
      else if (printable) typeAhead(key);
      else return;
    } else if (key === "Tab") {
      // Leaving the list keeps the highlighted choice and moves focus on.
      choose(active);
      return;
    } else if (key === "Escape") setOpen(false);
    else if (key === "Enter" || key === " ") choose(active);
    else if (key === "ArrowUp" && event.altKey) choose(active);
    else if (printable) typeAhead(key);
    else {
      const next = optionForKey(key, active, options.length);
      if (next === null) return;
      setActive(next);
    }
    // Also stops page-wide shortcuts, such as "/", while typing here.
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <span id={`${id}-label`} className="sr-only">
        {label}
      </span>
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-labelledby={`${id}-label`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? optionId(active) : undefined}
        className="control-input flex cursor-pointer items-center justify-between gap-3 pr-3.5 text-left"
        onClick={() => {
          // Safari doesn't focus a clicked button; the keys need focus.
          buttonRef.current?.focus();
          if (open) setOpen(false);
          else show();
        }}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
      >
        <span className="truncate">{options[selected]?.label}</span>
        <ChevronDownIcon
          className={`shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      <ul
        ref={listRef}
        id={`${id}-list`}
        role="listbox"
        aria-labelledby={`${id}-label`}
        hidden={!open}
        className={`popover absolute inset-x-0 z-50 max-h-[min(26.5rem,60vh)] overflow-y-auto p-1.5 ${
          above ? "bottom-full mb-2" : "top-full mt-2"
        }`}
        // Keeps focus on the button while the list is clicked or scrolled.
        onMouseDown={(event) => event.preventDefault()}
      >
        {options.map((option, index) => (
          <li
            key={option.value}
            id={optionId(index)}
            role="option"
            aria-selected={index === selected}
            data-active={index === active}
            className="listbox-option"
            onClick={() => choose(index)}
            onPointerMove={() => setActive(index)}
          >
            <span className="truncate">{option.label}</span>
            {index === selected && (
              <CheckIcon className="shrink-0 text-primary" />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

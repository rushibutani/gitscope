import type { SelectHTMLAttributes } from "react";
import { ChevronDownIcon } from "./Icon";

/**
 * A native select with its own arrow. The browser's arrow ignores padding and
 * sits against the edge, differently in every browser.
 */
export default function Select({
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className="relative block">
      <select
        {...props}
        className={`control-input cursor-pointer appearance-none pr-10 ${className}`}
      >
        {children}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted" />
    </span>
  );
}

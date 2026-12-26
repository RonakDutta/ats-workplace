import React from "react";
import { cn } from "../../lib/cn";

/** Parts of one page. `options` are `{ value, label, count }`. */
export default function Tabs({ value, onChange, options }) {
  return (
    <div
      role="group"
      aria-label="Show"
      className="flex gap-5 sm:gap-6 mb-5 sm:mb-6 border-b border-line overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden print:hidden"
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            "-mb-px shrink-0 whitespace-nowrap min-h-11 sm:min-h-0 pb-2.5 pt-1 sm:pt-0 border-b-[3px] font-semibold transition-colors duration-150",
            option.value === value ? "border-marker text-ink" : "border-transparent text-faint hover:text-ink",
          )}
        >
          {option.label}
          {option.count != null && <span className="ml-1.5 text-faint font-medium tabular-nums">{option.count}</span>}
        </button>
      ))}
    </div>
  );
}

import React from "react";
import { cn } from "../../lib/cn";

/** Parts of one page. `options` are `{ value, label, count }`. */
export default function Tabs({ value, onChange, options }) {
  return (
    <div role="group" aria-label="Show" className="flex gap-5 mb-4 border-b border-line overflow-x-auto [scrollbar-width:none] print:hidden">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            "-mb-px shrink-0 whitespace-nowrap min-h-11 pointer-fine:min-h-10 border-b-2 font-medium transition-colors duration-150 focus-visible:-outline-offset-2",
            option.value === value ? "border-accent text-ink" : "border-transparent text-faint hover:text-ink",
          )}
        >
          {option.label}
          {option.count != null && <span className="ml-1.5 text-faint font-normal tabular-nums">{option.count}</span>}
        </button>
      ))}
    </div>
  );
}

import React from "react";
import { cn } from "../../lib/cn";

/** Parts of one page. `options` are `{ value, label, count }`. */
export default function Tabs({ value, onChange, options }) {
  return (
    <div role="group" aria-label="Show" className="flex gap-6 mb-6 border-b border-line print:hidden">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            "-mb-px pb-2.5 border-b-[3px] font-semibold transition-colors duration-150",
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

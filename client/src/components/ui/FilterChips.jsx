import React from "react";
import { cn } from "../../lib/cn";

/** Filters with how many items each one has. `options` are `{ id, label, tone }`. */
export default function FilterChips({ label, options, counts, value, onChange }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-nowrap sm:flex-wrap gap-1.5 sm:gap-1 w-[calc(100%+2rem)] sm:w-auto overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 pb-0.5 sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
          className={cn(
            "shrink-0 whitespace-nowrap h-9.5 pointer-fine:h-8 px-3 pointer-fine:px-2.5 rounded-md text-[14.5px] font-medium transition-colors duration-150",
            option.tone ?? "tone-grey",
            value === option.id ? "bg-tone text-on-tone" : "text-muted hover:bg-hover hover:text-ink",
          )}
        >
          {option.label} <span className={cn("tabular-nums", value !== option.id && "text-faint")}>{counts[option.id]}</span>
        </button>
      ))}
    </div>
  );
}

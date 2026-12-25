import React from "react";
import { cn } from "../../lib/cn";

/** Filters with how many items each one has. `options` are `{ id, label, tone }`. */
export default function FilterChips({ label, options, counts, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
          className={cn(
            "h-8 px-2.5 rounded-md text-[14.5px] font-medium transition-colors duration-150",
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

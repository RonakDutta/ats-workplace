import React from "react";
import { cn } from "../../lib/cn";

/** A few options side by side, one of them chosen. `options` are `{ value, label, icon, count }`. */
export default function Segmented({ label, value, onChange, options, disabled, className }) {
  return (
    <div role="group" aria-label={label} className={cn("inline-flex max-w-full overflow-x-auto [scrollbar-width:none] rounded-lg bg-fill p-0.5", className)}>
      {options.map((option) => {
        const active = option.value === value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-1.5 min-h-10 pointer-fine:min-h-7.5 px-2.5 rounded-md text-[13px] font-medium whitespace-nowrap transition-colors duration-150 focus-visible:-outline-offset-2 disabled:opacity-60",
              active ? "bg-sheet text-ink shadow-raise" : "text-muted hover:text-ink",
            )}
          >
            {Icon && <Icon className="size-4 shrink-0" />}
            {option.label}
            {option.count != null && <span className="text-faint font-normal tabular-nums">{option.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

import React from "react";
import { cn } from "../../lib/cn";

/** A few options side by side, one of them chosen. */
export default function Segmented({ label, value, onChange, options, className }) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("inline-flex flex-wrap rounded-[4px] border border-line-strong p-0.5 gap-0.5", className)}
    >
      {options.map((option) => {
        const active = option.value === value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex items-center gap-1.5 h-8.5 px-2.5 sm:px-3 rounded-[2px] text-[15px] transition-colors duration-150",
              active ? "bg-accent text-on-accent font-medium" : "text-muted hover:bg-hover hover:text-ink",
            )}
          >
            {Icon && <Icon className="size-4 max-sm:hidden" />}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

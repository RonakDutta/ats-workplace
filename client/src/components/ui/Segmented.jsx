import React from "react";
import { cn } from "../../lib/cn";

/** A few options side by side, one of them chosen. */
export default function Segmented({ label, value, onChange, options, className }) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("inline-flex flex-wrap rounded-lg bg-fill p-0.5 gap-0.5", className)}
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
              "inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-[14px] font-semibold transition-colors duration-150",
              active ? "bg-sheet text-ink shadow-paper" : "text-muted hover:text-ink",
            )}
          >
            {Icon && <Icon className="size-4" />}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

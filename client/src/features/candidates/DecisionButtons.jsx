import React from "react";
import { Check, CircleHelp, X } from "lucide-react";
import { DECISIONS } from "../../lib/candidates";
import { cn } from "../../lib/cn";

const ICONS = { shortlisted: Check, maybe: CircleHelp, rejected: X };

/** The decision about one person. Pressing the current one again takes it back. */
export default function DecisionButtons({ value, onChange }) {
  return (
    <div role="group" aria-label="Decision" className="flex flex-wrap gap-2 @max-lg:justify-center print:hidden">
      {DECISIONS.map(({ id, label, key, tone }) => {
        const Icon = ICONS[id];
        const active = id === value;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            aria-keyshortcuts={key}
            title={`${label} (${key.toUpperCase()})`}
            onClick={() => onChange(active ? "new" : id)}
            className={cn(
              "inline-flex items-center gap-1.5 min-h-11 pointer-fine:min-h-9 px-3.5 rounded-lg border font-medium transition-colors duration-150",
              tone,
              active ? "border-tone-mark bg-tone-soft text-tone-ink" : "border-line-strong bg-sheet hover:bg-hover",
            )}
          >
            <Icon className="size-4 text-tone-ink" />
            {label}
          </button>
        );
      })}
    </div>
  );
}

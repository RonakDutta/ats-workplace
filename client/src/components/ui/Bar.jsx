import React from "react";
import { cn } from "../../lib/cn";

/** Horizontal bar for a value out of `max`. The number is always shown beside it. */
export default function Bar({ value, max = 100, tone = "tone-blue", className, label }) {
  const width = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      className={cn("h-2.5 rounded-[3px] overflow-hidden bg-fill print:border print:border-line", tone, className)}
      title={label}
    >
      <div className="h-full rounded-[3px] bg-tone-mark print:[print-color-adjust:exact]" style={{ width: `${width}%` }} />
    </div>
  );
}

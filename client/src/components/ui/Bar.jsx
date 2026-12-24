import React from "react";
import { cn } from "../../lib/cn";

/** Horizontal bar for a value out of `max`. The number is always shown beside it. */
export default function Bar({ value, max = 100, className, label }) {
  const width = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div className={cn("h-2.5 bg-sunken print:border print:border-line", className)} title={label}>
      <div className="h-full bg-accent rounded-r-[3px] print:[print-color-adjust:exact]" style={{ width: `${width}%` }} />
    </div>
  );
}

import React from "react";
import { cn } from "../../lib/cn";

/** Names the colours of a chart. `items` are `{ label, tone }`. */
export default function Legend({ items }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
      {items.map(({ label, tone }) => (
        <li key={label} className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className={cn("size-2.5 rounded-[3px] bg-tone-mark", tone)} />
          {label}
        </li>
      ))}
    </ul>
  );
}

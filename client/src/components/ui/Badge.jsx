import React from "react";
import { cn } from "../../lib/cn";

/** A short state or a skill in its own colour. */
export default function Badge({ tone = "tone-plain", dot, className, children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 h-6 px-2 rounded-md bg-tone-soft text-tone-ink text-[12.5px] font-medium whitespace-nowrap",
        tone,
        className,
      )}
    >
      {dot && <span aria-hidden="true" className="size-1.5 rounded-full bg-tone-mark" />}
      {children}
    </span>
  );
}

/** Skills side by side. */
export function Badges({ items, tone }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <li key={item}>
          <Badge tone={tone}>{item}</Badge>
        </li>
      ))}
    </ul>
  );
}

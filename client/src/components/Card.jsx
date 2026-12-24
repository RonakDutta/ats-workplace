import React from "react";
import { cn } from "../lib/cn";

/** One rounded block of a page, with an optional heading and something beside it. */
export default function Card({ title, hint, aside, className, children }) {
  return (
    <section className={cn("bg-sheet rounded-3xl shadow-sheet p-5 sm:p-7 print:break-inside-avoid print:rounded-none print:shadow-none print:px-0 print:py-3", className)}>
      {title && (
        <div className="flex items-start justify-between gap-4 mb-5 print:mb-2">
          <div>
            <h2 className="text-[19px] font-bold tracking-tight">{title}</h2>
            {hint && <p className="mt-0.5 text-[15px] text-faint">{hint}</p>}
          </div>
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}

/** A skill as a small rounded label. */
export function Chip({ tone = "plain", children }) {
  const tones = {
    plain: "bg-sunken text-muted",
    found: "bg-accent-soft text-accent",
    missing: "border border-dashed border-line-strong text-muted",
  };
  return (
    <li className={cn("inline-flex items-center h-8 px-3 rounded-full text-[14px] font-medium print:h-6 print:border print:border-line", tones[tone])}>{children}</li>
  );
}

export function Chips({ children }) {
  return <ul className="flex flex-wrap gap-2">{children}</ul>;
}

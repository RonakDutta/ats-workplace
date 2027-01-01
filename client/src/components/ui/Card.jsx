import React from "react";
import { cn } from "../../lib/cn";

/** A white panel. With a title it gets a header row. `flush` lets a table reach the edges. */
export default function Card({ title, hint, aside, flush, className, children }) {
  return (
    <section className={cn("min-w-0 rounded-2xl border border-line bg-sheet shadow-raise print:break-inside-avoid", flush && "overflow-hidden", className)}>
      {title && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 pt-4 pb-3">
          <div className="min-w-0">
            <h2 className="text-[16px] font-semibold leading-snug tracking-[-0.01em]">{title}</h2>
            {hint && <p className="text-[13px] text-faint">{hint}</p>}
          </div>
          {aside}
        </div>
      )}
      <div className={cn(!flush && (title ? "px-5 pt-1 pb-5" : "p-5"))}>{children}</div>
    </section>
  );
}

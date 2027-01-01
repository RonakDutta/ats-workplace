import React from "react";
import { cn } from "../../lib/cn";

/** A white panel. With a title it gets a header row. `flush` lets a table reach the edges. */
export default function Card({ title, hint, aside, flush, className, children }) {
  return (
    <section className={cn("min-w-0 rounded-lg border border-line bg-sheet shadow-raise print:break-inside-avoid", className)}>
      {title && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 min-h-12 px-4 py-2.5 border-b border-line">
          <div className="min-w-0">
            <h2 className="font-semibold leading-snug">{title}</h2>
            {hint && <p className="text-[13px] text-faint">{hint}</p>}
          </div>
          {aside}
        </div>
      )}
      <div className={cn(!flush && "p-4")}>{children}</div>
    </section>
  );
}

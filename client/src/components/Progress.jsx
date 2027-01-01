import React from "react";
import Card from "./ui/Card";

/** Scoring a pile of resumes. Every step shown is a request that actually finished. */
export function ScoringProgress({ done, total, label }) {
  return (
    <Card>
      <div className="flex items-baseline justify-between gap-4 mb-2">
        <p className="truncate">Scoring {label}</p>
        <p className="text-faint tabular-nums shrink-0">
          {done} of {total}
        </p>
      </div>
      <div role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={total} aria-label="Scoring progress" className="h-1.5 rounded-full overflow-hidden bg-fill">
        <div className="h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${(done / total) * 100}%` }} />
      </div>
    </Card>
  );
}

/** One thing in progress, for as long as it takes. */
export function Working({ children }) {
  return (
    <div role="status">
      <div aria-hidden="true" className="h-1.5 rounded-full overflow-hidden bg-fill">
        <div className="working h-full w-1/3 rounded-full bg-accent" />
      </div>
      <p className="mt-2 text-[13px] text-faint">{children}</p>
    </div>
  );
}

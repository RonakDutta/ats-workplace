import React from "react";

/** Every step shown is a request that actually finished. */
export default function ProgressBar({ done, total, label }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 mb-2 text-[15px]">
        <p className="truncate">{label}</p>
        <p className="text-faint tabular-nums shrink-0">
          {done} of {total}
        </p>
      </div>
      <div
        role="progressbar"
        aria-valuenow={done}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label="Scoring progress"
        className="h-2.5 rounded-[3px] overflow-hidden bg-fill"
      >
        <div className="tone-yellow h-full bg-tone-mark transition-[width]" style={{ width: `${(done / total) * 100}%` }} />
      </div>
    </div>
  );
}

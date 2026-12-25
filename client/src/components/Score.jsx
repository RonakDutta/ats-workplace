import React from "react";
import { tierFor } from "../lib/score";
import { cn } from "../lib/cn";

/** A score out of 100 on a swipe of highlighter. Without a score it shows a dash. */
export default function Score({ value, className }) {
  const tier = tierFor(value);
  return (
    <span
      title={tier.label}
      className={cn(
        "swipe inline-flex items-center justify-center min-w-11 h-7.5 px-2 font-display text-[17px] font-bold tabular-nums",
        tier.tone,
        className,
      )}
    >
      {value ?? <span aria-label="Not scored">&ndash;</span>}
    </span>
  );
}

/** The top of every report: the score, what it means and why. */
export function ScoreSummary({ score, label, badge, summary, children }) {
  return (
    <div className="flex gap-4 @sm:gap-6">
      <Score value={score} className="h-17 min-w-22 px-3 shrink-0 self-start text-[42px] tracking-tight @sm:h-24 @sm:min-w-32 @sm:px-5 @sm:text-[60px] print:h-16 print:text-[40px]" />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="font-display text-[21px] font-bold tracking-tight">{label}</p>
          {badge}
        </div>
        {summary && <p className="mt-1 text-muted max-w-[62ch]">{summary}</p>}
        {children && <div className="mt-4">{children}</div>}
      </div>
    </div>
  );
}

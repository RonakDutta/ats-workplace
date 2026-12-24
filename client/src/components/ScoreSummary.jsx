import React from "react";
import Card from "./Card";
import ScoreRing from "./ScoreRing";
import { tierFor } from "../lib/score";
import { cn } from "../lib/cn";

/** The top of every report: the score, what it means and why. */
export default function ScoreSummary({ score, label, badge, summary, children }) {
  return (
    <Card>
      <div className="flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-8 print:flex-row print:items-center">
        <ScoreRing score={score} large />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className={cn("text-[24px] font-bold tracking-tight", tierFor(score).color)}>{label}</p>
            {badge}
          </div>
          <p className="mt-1.5 text-[17px] text-muted max-w-[56ch]">{summary}</p>
          {children && <div className="mt-5">{children}</div>}
        </div>
      </div>
    </Card>
  );
}

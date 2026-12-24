import React from "react";
import { tierFor } from "../lib/score";
import { cn } from "../lib/cn";

const RADIUS = 42;
const LENGTH = 2 * Math.PI * RADIUS;

/** A score out of 100, drawn as a ring around the number. */
export default function ScoreRing({ score, large }) {
  return (
    <span className={cn("relative inline-flex shrink-0", large ? "size-36 print:size-28" : "size-14")}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="50" cy="50" r={RADIUS} fill="none" strokeWidth="9" className="stroke-fill" />
        <circle
          cx="50"
          cy="50"
          r={RADIUS}
          fill="none"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${(score / 100) * LENGTH} ${LENGTH}`}
          className={tierFor(score).ring}
        />
      </svg>
      <span
        className={cn(
          "absolute inset-0 flex items-center justify-center font-bold tabular-nums",
          large ? "text-[44px] tracking-tight" : "text-[17px]",
        )}
      >
        {score}
      </span>
    </span>
  );
}

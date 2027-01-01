import React from "react";
import { tierFor } from "../lib/score";
import { cn } from "../lib/cn";

/** A score in a table: the number and a small meter in the colour of its tier. */
export function ScoreMeter({ value, className }) {
  const tier = tierFor(value);
  if (value == null) return <span className="text-[13px] text-faint">Not scored</span>;
  return (
    <span className={cn("inline-flex items-center gap-2.5", tier.tone, className)} title={tier.label}>
      <span className="w-6 text-right font-semibold tabular-nums">{value}</span>
      <span aria-hidden="true" className="hidden @md:block w-14 h-1.5 rounded-full bg-fill overflow-hidden">
        <span className="block h-full rounded-full bg-tone-mark" style={{ width: `${value}%` }} />
      </span>
    </span>
  );
}

const RADIUS = 52;
const LENGTH = 2 * Math.PI * RADIUS;
// The ring is open at the bottom, like a gauge.
const ARC = 0.75;

/** The big score at the top of a report. */
export function ScoreGauge({ value, className }) {
  const tier = tierFor(value);
  const part = (share) => `${LENGTH * ARC * share} ${LENGTH}`;
  return (
    <div role="img" aria-label={`Score ${value} out of 100`} className={cn("relative size-36 shrink-0", tier.tone, className)}>
      <svg viewBox="0 0 120 120" className="size-full" aria-hidden="true">
        <g transform="rotate(135 60 60)" fill="none" strokeWidth="9" strokeLinecap="round">
          <circle cx="60" cy="60" r={RADIUS} className="stroke-fill" strokeDasharray={part(1)} />
          {value > 0 && <circle cx="60" cy="60" r={RADIUS} className="stroke-tone-mark" strokeDasharray={part(value / 100)} />}
        </g>
      </svg>
      <span aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[40px] leading-none font-semibold tracking-[-0.03em]">{value}</span>
        <span className="mt-1 text-[12.5px] text-faint">out of 100</span>
      </span>
    </div>
  );
}

/** How many of the must-have skills were found. */
export function SkillCount({ report }) {
  const found = report.matched_skills ?? [];
  const missing = report.missing_skills ?? [];
  const total = found.length + missing.length;
  if (total === 0) return <span className="text-faint">–</span>;
  return (
    <span className="tabular-nums text-muted whitespace-nowrap" title={missing.length > 0 ? `Missing: ${missing.join(", ")}` : "Every must-have was found"}>
      {found.length} of {total}
    </span>
  );
}

import React from "react";
import { tierFor } from "../lib/score";
import { cn } from "../lib/cn";

/** A score in a table: the number and a small meter in the colour of its tier. */
export function ScoreMeter({ value, className }) {
  const tier = tierFor(value);
  if (value == null) return <span className="text-[13px] text-faint">Not scored</span>;
  return (
    <span className={cn("inline-flex items-center gap-2.5 whitespace-nowrap", tier.tone, className)} title={tier.label}>
      <span className="w-7 shrink-0 text-right font-semibold tabular-nums text-tone-ink">{value}</span>
      <span aria-hidden="true" className="hidden @md:block w-14 h-2 shrink-0 rounded-sm bg-fill overflow-hidden">
        <span className="grow-x block h-full rounded-sm bar-x" style={{ width: `${value}%` }} />
      </span>
    </span>
  );
}

const TICKS = 55;
// The dial is open at the bottom: 270 degrees, starting at the lower left.
const START = 135;
const SWEEP = 270;

function Tick({ index, value }) {
  const share = index / (TICKS - 1);
  const on = value > 0 && share <= value / 100;
  const isTip = on && (index + 1) / (TICKS - 1) > value / 100;
  return (
    <line
      x1={isTip ? 170 : 174}
      x2={isTip ? 197 : 193}
      y1="100"
      y2="100"
      transform={`rotate(${START + SWEEP * share} 100 100)`}
      strokeWidth={isTip ? 5 : 3.5}
      className={on ? "tick-in stroke-tone-mark" : "stroke-fill"}
      strokeOpacity={on ? 0.4 + 0.6 * (share / (value / 100) || 0) : 1}
      style={on ? { animationDelay: `${index * 12}ms` } : undefined}
    />
  );
}

/** The big score on a dial of ticks, in the colour of its tier. The numbers grow with `size`. */
export function ScoreGauge({ value, size = "size-48" }) {
  return (
    <div role="img" aria-label={`Score ${value} out of 100`} className={cn("@container relative shrink-0", size, tierFor(value).tone)}>
      <svg viewBox="0 0 200 200" className="size-full text-tone-mark glow overflow-visible" aria-hidden="true" strokeLinecap="round">
        {Array.from({ length: TICKS }, (_, index) => (
          <Tick key={index} index={index} value={value} />
        ))}
      </svg>
      <span aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[31.25cqw] leading-none font-bold tracking-[-0.045em]">{value}</span>
        <span className="mt-[2cqw] text-[6.8cqw] leading-normal text-faint">out of 100</span>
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

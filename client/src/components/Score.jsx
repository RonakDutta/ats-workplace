import React from "react";
import { tierFor } from "../lib/score";
import { cn } from "../lib/cn";

/** Score with its meaning in words, so colour never carries it alone. */
export default function Score({ score, large }) {
  const tier = tierFor(score);
  return (
    <span className="inline-flex flex-col">
      <span
        className={cn(
          "font-serif font-semibold tabular-nums leading-none",
          large ? "text-[56px] tracking-[-0.02em]" : "text-[22px]",
        )}
      >
        {score}
      </span>
      <span className={cn("whitespace-nowrap", large ? "mt-2 text-[16px]" : "mt-1 text-[13px]", tier.color)}>
        {tier.label}
      </span>
    </span>
  );
}

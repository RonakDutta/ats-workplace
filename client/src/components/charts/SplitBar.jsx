import React from "react";
import { cn } from "../../lib/cn";

/** One bar split into parts, without the numbers, for a table row. */
export function SplitLine({ parts, className }) {
  return (
    <span aria-hidden="true" className={cn("flex gap-0.5 h-2 rounded-full overflow-hidden", className)}>
      {parts
        .filter(({ value }) => value > 0)
        .map(({ id, tone, label, value }) => (
          <span key={id} title={`${label}: ${value}`} className={cn("bg-tone-mark", tone)} style={{ flexGrow: value }} />
        ))}
    </span>
  );
}

/** A whole and its parts: the split bar, then every part with its number and share. */
export default function SplitBar({ parts, unit }) {
  const total = parts.reduce((sum, { value }) => sum + value, 0);
  return (
    <div>
      <p className="text-[26px] leading-none font-semibold tracking-[-0.02em]">
        {total}
        <span className="ml-1.5 text-[14px] font-normal tracking-normal text-faint">{total === 1 ? unit : `${unit}s`}</span>
      </p>
      <SplitLine parts={parts} className="mt-4 h-2.5" />
      <dl className="mt-3 divide-y divide-line">
        {parts.map(({ id, label, note, tone, value }) => (
          <div key={id} className={cn("flex items-center gap-2.5 py-2", tone)}>
            <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-tone-mark" />
            <dt className="flex-1 min-w-0">
              {label}
              {note && <span className="ml-2 text-[13px] text-faint">{note}</span>}
            </dt>
            <dd className="w-8 text-right font-medium tabular-nums">{value}</dd>
            <dd className="w-11 text-right text-faint tabular-nums">{total > 0 ? Math.round((value / total) * 100) : 0}%</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

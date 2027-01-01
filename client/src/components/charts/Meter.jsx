import React from "react";

/** A labelled value from 0 to 100 in the colour of `hue`, or `value` out of `max` when that is given. */
export default function Meter({ label, note, value, max, hue = "hue-sky" }) {
  const share = (value / (max ?? 100)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[13px] text-muted">{label}</span>
        <span className="font-semibold tabular-nums whitespace-nowrap">
          {value}
          {max != null && <span className="font-normal text-faint"> of {max}</span>}
        </span>
      </div>
      <div aria-hidden="true" className="mt-1.5 h-2.5 rounded-sm bg-fill overflow-hidden">
        <div className={`${hue} grow-x h-full rounded-sm bar-x`} style={{ width: `${share}%` }} />
      </div>
      {note && <p className="mt-1.5 text-[13px] text-faint">{note}</p>}
    </div>
  );
}

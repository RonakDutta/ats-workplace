import React from "react";

/** A labelled value from 0 to 100, or `value` out of `max` when that is given. */
export default function Meter({ label, note, value, max }) {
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
      <div aria-hidden="true" className="mt-1.5 h-1.5 rounded-full bg-fill overflow-hidden">
        <div className="tone-info h-full rounded-full bg-tone-mark" style={{ width: `${share}%` }} />
      </div>
      {note && <p className="mt-1.5 text-[13px] text-faint">{note}</p>}
    </div>
  );
}

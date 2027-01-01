import React, { useState } from "react";
import Tip from "./Tip";
import { cn } from "../../lib/cn";

const HEIGHT = 168;

/** Two or three round numbers from zero to just above the highest column. */
function scale(max) {
  const step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000].find((size) => max / size <= 3) ?? Math.ceil(max / 3);
  const top = Math.max(1, Math.ceil(max / step)) * step;
  return { top, ticks: Array.from({ length: top / step + 1 }, (_, index) => index * step) };
}

/**
 * Counts side by side. `columns` are `{ id, axis, label, value, tone }`, where
 * `axis` is the short name under a column and `label` the one in the tooltip.
 */
export default function ColumnChart({ label, columns, unit, every = 1 }) {
  const [active, setActive] = useState(null);
  const { top, ticks } = scale(Math.max(...columns.map(({ value }) => value)));
  const shown = columns[active];

  return (
    <figure aria-label={label} className="grid grid-cols-[1.75rem_minmax(0,1fr)] pt-2">
      <div aria-hidden="true" className="relative text-[12px] text-faint tabular-nums" style={{ height: HEIGHT }}>
        {ticks.map((tick) => (
          <span key={tick} className="absolute right-2 translate-y-1/2 leading-none" style={{ bottom: `${(tick / top) * 100}%` }}>
            {tick}
          </span>
        ))}
      </div>
      <div className="relative">
        <div aria-hidden="true" className="absolute inset-x-0 top-0" style={{ height: HEIGHT }}>
          {ticks.map((tick) => (
            <span key={tick} className="absolute inset-x-0 h-px bg-line" style={{ bottom: `${(tick / top) * 100}%` }} />
          ))}
        </div>
        <ol className="relative flex">
          {columns.map(({ id, axis, label: name, value, tone = "tone-info" }, index) => (
            <li
              key={id}
              tabIndex={0}
              aria-label={`${name}: ${value}`}
              onPointerEnter={() => setActive(index)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
              className={cn("flex-1 min-w-0 rounded-sm", tone)}
            >
              <span className="flex items-end justify-center px-px" style={{ height: HEIGHT }}>
                <span
                  className={cn("grow-y w-full max-w-8 rounded-t-md bar-y transition-opacity duration-100", active !== null && active !== index && "opacity-50")}
                  style={{ height: `${(value / top) * 100}%`, animationDelay: `${index * 25}ms` }}
                />
              </span>
              <span aria-hidden="true" className="block mt-1.5 text-center text-[12px] text-faint tabular-nums">
                {index % every === 0 ? axis : "\u00a0"}
              </span>
            </li>
          ))}
        </ol>
        {shown && <Tip x={(active + 0.5) / columns.length} top={-6} value={`${shown.value} ${shown.value === 1 ? unit : `${unit}s`}`} label={shown.label} />}
      </div>
    </figure>
  );
}

import React from "react";

/**
 * What a chart says about the mark under the pointer or in focus. `x` is a
 * share of the chart's width from 0 to 1, so it never leaves the chart.
 */
export default function Tip({ x, top = 0, value, label, children }) {
  return (
    <div
      aria-hidden="true"
      className="absolute z-10 w-max max-w-56 px-2.5 py-1.5 rounded-md bg-sheet shadow-float text-[13px] leading-snug pointer-events-none"
      style={{ left: `${x * 100}%`, top, transform: `translateX(${-x * 100}%)` }}
    >
      {value != null && <p className="font-semibold">{value}</p>}
      {label && <p className="text-muted">{label}</p>}
      {children}
    </div>
  );
}

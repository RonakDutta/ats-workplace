import React from "react";
import { Link } from "react-router-dom";
import { cn } from "../../lib/cn";

/** Headline numbers in a row. `items` are `{ label, value, unit, note, to }`. */
export default function Stats({ items }) {
  return (
    <dl className="grid grid-cols-2 @3xl:grid-cols-4 gap-3">
      {items.map(({ label, value, unit, note, to }) => (
        <div
          key={label}
          className={cn(
            "relative min-w-0 rounded-lg border border-line bg-sheet px-4 py-3.5 shadow-raise",
            to && "transition-colors duration-150 hover:border-line-strong",
          )}
        >
          <dt className="text-[13px] text-faint truncate">
            {to ? (
              <Link to={to} className="after:absolute after:inset-0 after:rounded-lg">
                {label}
              </Link>
            ) : (
              label
            )}
          </dt>
          <dd className="mt-1">
            <span className={cn("block font-semibold tracking-[-0.02em] truncate", typeof value === "string" ? "text-[20px] leading-[34px]" : "text-[26px] leading-[34px]")}>
              {value ?? "–"}
              {unit && <span className="ml-1 text-[14px] font-normal tracking-normal text-faint">{unit}</span>}
            </span>
            {note && <span className="block text-[13px] text-faint truncate">{note}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

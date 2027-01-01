import React from "react";
import { Link } from "react-router-dom";
import { cn } from "../lib/cn";

/**
 * The rich panel a page opens with. `stats` are `{ label, value, note, to }`
 * and sit in a row along the bottom.
 */
export default function Showpiece({ stats, className, children }) {
  return (
    <section className={cn("showpiece relative isolate min-w-0 rounded-2xl border border-line overflow-hidden print:break-inside-avoid", className)}>
      <div className="p-5 @3xl:p-7">{children}</div>
      {stats && (
        <dl className="grid grid-cols-2 @3xl:grid-cols-4 border-t border-line">
          {stats.map(({ label, value, note, to }) => (
            <div
              key={label}
              className={cn(
                "relative min-w-0 px-5 @3xl:px-7 py-4 border-line even:border-l @max-3xl:nth-[n+3]:border-t @3xl:not-first:border-l",
                to && "transition-colors duration-150 hover:bg-hover",
              )}
            >
              <dt className="text-[13px] text-faint truncate">
                {to ? (
                  <Link to={to} className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-accent">
                    {label}
                  </Link>
                ) : (
                  label
                )}
              </dt>
              <dd className="mt-0.5">
                <span className="block text-[26px] leading-9 font-semibold tracking-[-0.025em] truncate">{value}</span>
                {note && <span className="block text-[13px] leading-snug text-muted line-clamp-2 @3xl:line-clamp-1">{note}</span>}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

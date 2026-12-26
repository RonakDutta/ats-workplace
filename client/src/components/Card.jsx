import React from "react";
import { cn } from "../lib/cn";

function Heading({ title, hint, aside }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 mb-4 print:mb-2">
      <div className="min-w-0">
        <h2 className="font-display text-[19px] leading-snug font-bold tracking-tight">{title}</h2>
        {hint && <p className="text-[14px] text-faint">{hint}</p>}
      </div>
      {aside}
    </div>
  );
}

/** A part of a page, straight on the paper. */
export function Section({ title, hint, aside, className, children }) {
  return (
    <section className={cn("print:break-inside-avoid print:py-3", className)}>
      {title && <Heading title={title} hint={hint} aside={aside} />}
      {children}
    </section>
  );
}

/** A part of a page set apart by an outline, for forms and side notes. */
export default function Card({ title, hint, aside, className, children }) {
  return (
    <Section
      title={title}
      hint={hint}
      aside={aside}
      className={cn("rounded-xl border border-line p-4 sm:p-5 print:rounded-none print:border-0 print:px-0", className)}
    >
      {children}
    </Section>
  );
}

/** A skill marked with a highlighter. */
export function Chip({ tone = "tone-grey", children }) {
  return <li className={cn("swipe px-2 py-0.5 text-[14.5px] font-medium", tone)}>{children}</li>;
}

export function Chips({ children }) {
  return <ul className="flex flex-wrap gap-2">{children}</ul>;
}

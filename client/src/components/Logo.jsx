import React from "react";

/** A sheet of paper with a folded corner and a tick. */
export default function Logo() {
  return (
    <span className="inline-flex items-center gap-2 text-ink">
      <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden="true">
        <path d="M4 1h11l5 5v17H4z" className="fill-accent" />
        <path d="M15 1v5h5z" className="fill-sheet" opacity="0.45" />
        <path d="M7.5 14l3 3 6-7" className="stroke-on-accent" strokeWidth="2.2" fill="none" />
      </svg>
      <span className="font-serif text-[18px] font-semibold tracking-tight whitespace-nowrap">
        ATS Workplace
      </span>
    </span>
  );
}

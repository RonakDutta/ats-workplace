import React from "react";

/** Three bars, rising: a score going up. */
export default function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="size-7 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="9" className="fill-accent" />
        <path d="M9 22v-5M16 22v-9M23 22V9" className="stroke-on-accent" strokeWidth="3.6" strokeLinecap="round" />
      </svg>
      <span className="text-[15px] font-semibold tracking-[-0.01em] whitespace-nowrap">ATS Workplace</span>
    </span>
  );
}

import React from "react";
import { cn } from "../lib/cn";

/** A tick on a swipe of highlighter. The word takes the colour of the text around it. */
export default function Logo({ className }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 32 32" className="size-7 shrink-0" aria-hidden="true">
        <path
          d="M5 5.5 27.5 4c1 0 1.5.6 1.5 1.5L27.6 27c0 1-.6 1.6-1.6 1.6L4.6 28C3.6 28 3 27.4 3 26.4L3.6 7c0-.9.5-1.5 1.4-1.5Z"
          className="fill-marker"
        />
        <path
          d="m9.5 16.8 4.5 4.5 9-10.3"
          className="stroke-on-tone"
          fill="none"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-display text-[17px] font-bold tracking-tight whitespace-nowrap">ATS Workplace</span>
    </span>
  );
}

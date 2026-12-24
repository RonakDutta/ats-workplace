import React from "react";

export default function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5 text-ink">
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="10" className="fill-primary" />
        <path
          d="M9.5 16.5l4.5 4.5 9-10"
          className="stroke-on-primary"
          fill="none"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="text-[16px] sm:text-[18px] font-bold tracking-tight whitespace-nowrap">ATS Workplace</span>
    </span>
  );
}

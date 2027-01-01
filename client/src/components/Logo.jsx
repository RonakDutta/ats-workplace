import React from "react";
import { cn } from "../lib/cn";

/** Two documents, the resume and the job, and the part where they match. */
export function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("block shrink-0", className)} aria-hidden="true">
      <rect x="1.5" y="1.5" width="19.5" height="19.5" rx="5.5" fill="#0a6ebd" />
      <rect x="11" y="11" width="19.5" height="19.5" rx="5.5" fill="#58b4ff" />
      <path d="M16.5 11H21v4.5a5.5 5.5 0 0 1-5.5 5.5H11v-4.5a5.5 5.5 0 0 1 5.5-5.5z" fill="#ffb648" />
    </svg>
  );
}

export default function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark className="size-7" />
      <span className="text-[15.5px] leading-none font-bold tracking-[-0.025em] whitespace-nowrap">ATS Workplace</span>
    </span>
  );
}

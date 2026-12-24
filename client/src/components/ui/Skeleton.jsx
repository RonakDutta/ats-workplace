import React from "react";
import { cn } from "../../lib/cn";

/** Block that holds a layout's shape while data loads. */
export default function Skeleton({ className }) {
  return <div aria-hidden="true" className={cn("h-4 rounded-[3px] bg-sunken", className)} />;
}

export function SkeletonRows({ rows = 5 }) {
  return (
    <div role="status" aria-label="Loading" className="divide-y divide-line border-t border-line">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-6 h-16">
          <Skeleton className="flex-1 max-w-72" />
          <Skeleton className="w-12 ml-auto" />
          <Skeleton className="w-24 hidden sm:block" />
        </div>
      ))}
    </div>
  );
}

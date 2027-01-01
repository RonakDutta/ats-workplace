import React from "react";
import { cn } from "../../lib/cn";

/** Block that holds a layout's shape while data loads. */
export default function Skeleton({ className }) {
  return <div aria-hidden="true" className={cn("rounded-2xl border border-line bg-sunken", className)} />;
}

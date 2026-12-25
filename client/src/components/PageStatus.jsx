import React from "react";
import { LoadError } from "./ui/EmptyState";
import { SkeletonRows } from "./ui/Skeleton";

/** Stands in for a page's content while its data loads, or when loading failed. */
export default function PageStatus({ failed, what, onRetry }) {
  return failed ? <LoadError what={what} onRetry={onRetry} /> : <SkeletonRows />;
}

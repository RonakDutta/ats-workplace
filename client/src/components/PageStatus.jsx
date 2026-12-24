import React from "react";
import Card from "./Card";
import { LoadError } from "./ui/EmptyState";
import { SkeletonRows } from "./ui/Skeleton";

/** Stands in for a page's cards while its data loads, or when loading failed. */
export default function PageStatus({ failed, what, onRetry }) {
  return <Card>{failed ? <LoadError what={what} onRetry={onRetry} /> : <SkeletonRows />}</Card>;
}

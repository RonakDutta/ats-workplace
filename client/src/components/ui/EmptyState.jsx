import React from "react";
import Button from "./Button";

export default function EmptyState({ title, description, action }) {
  return (
    <div className="py-10">
      <p className="font-serif text-[20px] font-semibold">{title}</p>
      {description && <p className="mt-1.5 text-muted max-w-[52ch]">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function LoadError({ what, onRetry }) {
  return (
    <EmptyState
      title={`Could not load ${what}`}
      description="The server may be waking up, which can take up to a minute."
      action={<Button onClick={onRetry}>Try again</Button>}
    />
  );
}

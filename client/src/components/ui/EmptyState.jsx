import React from "react";
import Button from "./Button";
import Card from "./Card";

export default function EmptyState({ title, description, action }) {
  return (
    <div className="px-4 py-12 text-center">
      <p className="text-[15px] font-semibold">{title}</p>
      {description && <p className="mt-1 mx-auto text-faint max-w-[46ch]">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function LoadError({ what, onRetry }) {
  return (
    <Card>
      <EmptyState
        title={`Could not load ${what}`}
        description="The server may be waking up, which can take up to a minute."
        action={<Button onClick={onRetry}>Try again</Button>}
      />
    </Card>
  );
}

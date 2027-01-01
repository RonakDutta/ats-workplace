import React from "react";

/** Something worth acting on, with the button that does it. */
export default function Notice({ action, children }) {
  return (
    <div className="tone-warn flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 mb-4 px-4 py-2.5 rounded-lg bg-tone-soft print:hidden">
      <p className="font-medium text-tone-ink max-w-[70ch]">{children}</p>
      {action}
    </div>
  );
}

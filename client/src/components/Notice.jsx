import React from "react";

/** Something worth acting on, with the button that does it. */
export default function Notice({ action, children }) {
  return (
    <div className="tone-yellow flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2.5 sm:gap-3 mb-5 sm:mb-6 px-4 py-3 sm:py-2.5 rounded-lg bg-tone-soft print:hidden">
      <p className="font-medium text-tone-ink max-w-[70ch]">{children}</p>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

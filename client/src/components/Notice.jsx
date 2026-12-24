import React from "react";

/** Something worth acting on, with the button that does it. */
export default function Notice({ action, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-7 py-4 rounded-3xl bg-accent-soft">
      <p className="font-medium max-w-[52ch]">{children}</p>
      {action}
    </div>
  );
}

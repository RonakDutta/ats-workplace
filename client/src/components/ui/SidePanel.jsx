import React, { useEffect } from "react";

/**
 * A panel on the right that leaves the page beside it usable. On wide screens
 * `Page` makes room for it, on small ones it covers the page. Escape closes it.
 */
export default function SidePanel({ label, onClose, children }) {
  useEffect(() => {
    const onKeyDown = (event) => {
      // An open menu or dialog closes first.
      if (event.key === "Escape" && !document.querySelector('[role="menu"], [role="dialog"]')) onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <aside
      aria-label={label}
      className="slide-in fixed inset-y-0 right-0 z-40 w-full sm:w-[31rem] flex flex-col bg-sheet border-l border-line max-xl:shadow-float print:hidden"
    >
      {children}
    </aside>
  );
}

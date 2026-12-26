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

    // Lock background scroll only when the panel overlaps the page (< xl).
    const mql = window.matchMedia("(max-width: 79.99rem)");
    const prevOverflow = document.body.style.overflow;
    const syncScroll = () => {
      document.body.style.overflow = mql.matches ? "hidden" : prevOverflow;
    };
    syncScroll();
    mql.addEventListener("change", syncScroll);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      mql.removeEventListener("change", syncScroll);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className="scrim-in hidden sm:block xl:hidden fixed inset-0 z-39 bg-scrim print:hidden"
      />
      <aside
        aria-label={label}
        className="slide-in fixed inset-y-0 right-0 z-40 w-full sm:w-[31rem] flex flex-col bg-sheet sm:border-l border-line max-xl:shadow-float print:hidden"
      >
        {children}
      </aside>
    </>
  );
}

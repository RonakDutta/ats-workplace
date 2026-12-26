import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { cn } from "../../lib/cn";

/**
 * Minimal modal: scrim, escape to close, scroll lock, and focus moved into the
 * panel on open and back to the opener on close.
 */
export default function Modal({
  open,
  onClose,
  label,
  labelledBy,
  describedBy,
  placement = "responsive",
  className,
  children,
}) {
  const panelRef = useRef(null);
  const openerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    openerRef.current = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose?.();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;

      const focusable = panelRef.current.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown, true);
    const frame = requestAnimationFrame(() => {
      const target = panelRef.current?.querySelector("[data-autofocus]");
      (target ?? panelRef.current)?.focus();
    });

    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      cancelAnimationFrame(frame);
      document.body.style.overflow = overflow;
      if (openerRef.current instanceof HTMLElement) openerRef.current.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  const isTop = placement === "top";

  return createPortal(
    <div
      className={cn(
        "fixed inset-0 z-60 flex justify-center print:hidden",
        isTop
          ? "items-start p-3 pt-[max(0.75rem,env(safe-area-inset-top,0px))] sm:p-6 sm:pt-[12dvh]"
          : "items-end sm:items-center p-0 sm:p-6",
      )}
    >
      <div
        className="scrim-in absolute inset-0 bg-scrim"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        tabIndex={-1}
        className={cn(
          "sheet-up relative w-full overflow-y-auto overscroll-contain bg-sheet shadow-float focus:outline-none",
          isTop
            ? "max-w-xl max-h-[82dvh] rounded-xl"
            : "sm:max-w-md max-h-[90dvh] rounded-t-2xl sm:rounded-xl pb-[env(safe-area-inset-bottom,0px)] sm:pb-0",
          className,
        )}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}

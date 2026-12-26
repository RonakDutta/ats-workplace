import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "../../lib/cn";

const GAP = 6;
const EDGE = 8;

/** Dropdown drawn at the end of the page, so nothing around the trigger can cut it off. */
export default function Menu({ trigger, align = "end", width = 224, children }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const id = useId();

  const place = useCallback(() => {
    const anchor = triggerRef.current;
    if (!anchor) return;

    const rect = anchor.getBoundingClientRect();
    const effectiveWidth = Math.min(width, window.innerWidth - EDGE * 2);
    const panelHeight = panelRef.current?.offsetHeight ?? 0;
    const roomBelow = window.innerHeight - rect.bottom;
    const flipUp =
      panelHeight > 0 &&
      roomBelow < panelHeight + GAP + EDGE &&
      rect.top > roomBelow;

    const rawLeft = align === "end" ? rect.right - effectiveWidth : rect.left;
    const rawTop = flipUp ? rect.top - panelHeight - GAP : rect.bottom + GAP;

    setPos({
      top: Math.max(EDGE, Math.min(rawTop, Math.max(EDGE, window.innerHeight - panelHeight - EDGE))),
      left: Math.min(
        Math.max(EDGE, rawLeft),
        Math.max(EDGE, window.innerWidth - effectiveWidth - EDGE),
      ),
    });
  }, [align, width]);

  // Measuring happens in a ref callback rather than an effect: it runs after
  // the panel is in the DOM but before paint, so the first frame is already
  // positioned and there is nothing to flash.
  const attachPanel = useCallback(
    (node) => {
      panelRef.current = node;
      if (node) place();
    },
    [place],
  );

  useEffect(() => {
    if (!open) return undefined;

    const onPointerDown = (event) => {
      if (
        panelRef.current?.contains(event.target) ||
        triggerRef.current?.contains(event.target)
      ) {
        return;
      }
      setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    // Capture phase so the panel follows any scrolling ancestor, not just the page.
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [open, place]);

  return (
    <>
      {trigger({
        ref: triggerRef,
        onClick: () => setOpen((value) => !value),
        "aria-haspopup": "menu",
        "aria-expanded": open,
        "aria-controls": open ? id : undefined,
      })}

      {open &&
        createPortal(
          <div
            ref={attachPanel}
            id={id}
            role="menu"
            style={{
              position: "fixed",
              top: pos?.top ?? -9999,
              left: pos?.left ?? -9999,
              width,
              maxWidth: "calc(100vw - 16px)",
              maxHeight: "min(65dvh, 26rem)",
              visibility: pos ? "visible" : "hidden",
            }}
            className="z-70 p-1.5 overflow-y-auto overscroll-contain bg-sheet text-ink rounded-xl shadow-float"
            onClick={() => setOpen(false)}
          >
            {children}
          </div>,
          document.body,
        )}
    </>
  );
}

export function MenuItem({
  icon: Icon,
  danger,
  selected,
  trailing,
  className,
  children,
  ...props
}) {
  return (
    <button
      type="button"
      role="menuitem"
      className={cn(
        "w-full flex items-center gap-2.5 px-2.5 min-h-11 pointer-fine:min-h-8.5 rounded-md text-[14.5px] text-left disabled:opacity-40 disabled:pointer-events-none",
        danger
          ? "text-danger hover:bg-danger-soft"
          : selected
            ? "bg-hover text-ink font-semibold"
            : "text-ink hover:bg-hover",
        className,
      )}
      {...props}
    >
      {Icon && <Icon className="size-4 shrink-0" />}
      <span className="truncate flex-1">{children}</span>
      {trailing}
    </button>
  );
}

export function MenuSeparator() {
  return <div className="-mx-1.5 my-1.5 h-px bg-line" />;
}

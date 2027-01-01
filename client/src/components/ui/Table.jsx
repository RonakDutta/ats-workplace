import React from "react";
import { cn } from "../../lib/cn";

/**
 * A table that fills a flush Card. Columns hide by the width of the page, not
 * the screen, so they fit beside the sidebar too.
 */
export function Table({ children }) {
  return <table className="w-full text-left border-collapse">{children}</table>;
}

export function Th({ className, children }) {
  return (
    <th scope="col" className={cn("h-9 px-3 @lg:px-4 first:pl-5 last:pr-5 bg-sunken border-b border-line text-[12.5px] font-medium text-faint whitespace-nowrap", className)}>
      {children}
    </th>
  );
}

export function Td({ className, children }) {
  return <td className={cn("px-3 @lg:px-4 first:pl-5 last:pr-5 py-3 align-middle", className)}>{children}</td>;
}

/** A row that opens something when clicked anywhere but on its own controls. */
export function ClickableRow({ onOpen, children }) {
  return (
    <tr
      onClick={(event) => {
        if (!event.target.closest("a, button, input, label")) onOpen();
      }}
      className="group cursor-pointer not-last:border-b border-line transition-colors duration-100 hover:bg-hover"
    >
      {children}
    </tr>
  );
}

export function Row({ children }) {
  return <tr className="not-last:border-b border-line">{children}</tr>;
}

export function Checkbox({ label, ...props }) {
  return (
    <label className="flex items-center justify-center size-10 pointer-fine:size-8 -my-1 cursor-pointer">
      <input type="checkbox" aria-label={label} className="size-4.5 pointer-fine:size-4 accent-accent cursor-pointer" {...props} />
    </label>
  );
}

import React from "react";
import { cn } from "../../lib/cn";

/** Tables hide columns by the width of the page, not the screen, so they still fit beside a panel. */
export function Table({ children }) {
  return <table className="w-full text-left border-collapse">{children}</table>;
}

export function Th({ className, children }) {
  return (
    <th scope="col" className={cn("pb-2 pr-4 border-b border-line-strong text-[13.5px] font-medium text-faint whitespace-nowrap", className)}>
      {children}
    </th>
  );
}

export function Td({ className, children }) {
  return <td className={cn("py-2.5 pr-4 border-b border-line align-middle", className)}>{children}</td>;
}

/** A row that opens something when clicked anywhere but on its own controls. */
export function ClickableRow({ onOpen, active, children }) {
  return (
    <tr
      onClick={(event) => {
        if (!event.target.closest("a, button, input, label")) onOpen();
      }}
      className={cn("group cursor-pointer transition-colors duration-100", active ? "bg-fill" : "hover:bg-hover")}
    >
      {children}
    </tr>
  );
}

export function Checkbox({ label, className, ...props }) {
  return (
    <label className="flex items-center justify-center size-10 pointer-fine:size-8 -my-1 -ml-1.5 pointer-fine:ml-0 cursor-pointer">
      <input type="checkbox" aria-label={label} className={cn("size-4.5 pointer-fine:size-4 accent-accent cursor-pointer", className)} {...props} />
    </label>
  );
}

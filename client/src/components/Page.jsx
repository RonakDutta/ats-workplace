import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, Pencil } from "lucide-react";
import usePageTitle from "../hooks/usePageTitle";
import { cn } from "../lib/cn";

/** Everything beside the sidebar. `panel` is a SidePanel, which gets its own space on wide screens. */
export function Page({ panel, children }) {
  return (
    <>
      <main className={cn("print:mr-0", panel && "xl:mr-[31rem]")}>
        <div className="@container mx-auto w-full max-w-[80rem] pb-24 px-4 sm:px-8 print:p-0 print:max-w-none">
          {children}
        </div>
      </main>
      {panel}
    </>
  );
}

/** The heading of a page. `pageTitle` is for the browser tab when `title` is not plain text. */
export function PageHeader({ back, title, pageTitle, intro, actions }) {
  usePageTitle(pageTitle ?? title);
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 pt-6 pb-6 sm:pt-9 print:p-0 print:pb-3">
      <div className="min-w-0 max-w-full">
        {back && (
          <Link
            to={back.to}
            className="inline-flex items-center gap-1 -ml-1 mb-2 text-[14px] text-faint hover:text-ink print:hidden"
          >
            <ChevronLeft className="size-4" />
            {back.label}
          </Link>
        )}
        <h1 className="font-display text-[27px] sm:text-[32px] leading-[1.15] font-bold tracking-[-0.02em] break-words">
          {title}
        </h1>
        {intro && <div className="mt-1.5 text-muted max-w-[65ch]">{intro}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 print:hidden">{actions}</div>}
    </header>
  );
}

/** A page title that turns into a text field when clicked. `onSave` gets the new name. */
export function EditableTitle({ value, label, onSave }) {
  const [draft, setDraft] = useState(null);

  const finish = () => {
    const next = draft?.trim();
    setDraft(null);
    if (next && next !== value) onSave(next);
  };

  if (draft === null) {
    return (
      <button
        type="button"
        onClick={() => setDraft(value)}
        title={label}
        className="group -mx-2 px-2 rounded-lg text-left hover:bg-hover"
      >
        {value}
        <Pencil
          aria-label={label}
          className="inline size-4.5 ml-3 text-faint opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 print:hidden"
        />
      </button>
    );
  }
  return (
    <input
      autoFocus
      value={draft}
      aria-label={label}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={finish}
      onKeyDown={(event) => {
        if (event.key === "Enter") finish();
        if (event.key === "Escape") setDraft(null);
      }}
      className="w-[32rem] max-w-full -mx-2 px-2 rounded-lg bg-sheet outline-2 outline-accent"
    />
  );
}

/** Main content on the left, supporting blocks on the right. One column on phones and paper. */
export function Columns({ children, side }) {
  return (
    <div className="grid grid-cols-1 gap-x-10 gap-y-8 items-start @4xl:grid-cols-[minmax(0,1fr)_23rem] print:block">
      <div className="space-y-9 min-w-0 print:space-y-0">{children}</div>
      <div className="space-y-6 min-w-0 print:space-y-0">{side}</div>
    </div>
  );
}

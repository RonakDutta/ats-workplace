import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import usePageTitle from "../hooks/usePageTitle";
import { cn } from "../lib/cn";

/** The desk the sheets lie on. */
export function Page({ className, children }) {
  return (
    <main
      className={cn(
        "mx-auto w-full max-w-[72rem] pb-16 sm:px-6 print:p-0 print:max-w-none",
        className,
      )}
    >
      {children}
    </main>
  );
}

/** One white page. */
export function Sheet({ as: Tag = "div", className, children, ...props }) {
  return (
    <Tag
      className={cn(
        "bg-sheet sm:rounded-[3px] shadow-sheet px-5 sm:px-10 lg:px-14 py-8 sm:py-12",
        "print:shadow-none print:p-0",
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

/** `actions` are buttons, left out of print. `aside` is content and does print. */
export function SheetHeader({ back, title, pageTitle, intro, actions, aside }) {
  usePageTitle(pageTitle ?? title);

  return (
    <header className="pb-8 sm:pb-10 print:pb-4">
      {back && (
        <Link
          to={back.to}
          className="inline-flex items-center gap-1.5 mb-4 text-[15px] text-faint hover:text-ink print:hidden"
        >
          <ArrowLeft className="size-4" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between print:flex-row print:justify-between">
        <div className="min-w-0">
          <h1 className="text-[30px] sm:text-[38px] print:text-[28px] leading-[1.15] font-semibold tracking-[-0.015em] break-words">
            {title}
          </h1>
          {intro && <div className="mt-3 text-[17px] text-muted max-w-[60ch] print:mt-1.5">{intro}</div>}
        </div>
        {aside && <div className="shrink-0">{aside}</div>}
        {actions && (
          <div className="flex flex-wrap items-center gap-2 shrink-0 md:pt-1.5 print:hidden">
            {actions}
          </div>
        )}
      </div>
    </header>
  );
}

/** A ruled section with its heading out in the margin, like a printed report. */
export function Section({ title, hint, children, className }) {
  return (
    <section
      className={cn(
        "grid gap-x-10 gap-y-4 border-t border-line py-7 lg:grid-cols-[10.5rem_minmax(0,1fr)]",
        "print:grid-cols-[9rem_minmax(0,1fr)] print:py-3 print:break-inside-avoid",
        className,
      )}
    >
      <div>
        <h2 className="text-[18px] leading-snug font-semibold">{title}</h2>
        {hint && <p className="mt-1 text-[14px] text-faint max-w-[44ch]">{hint}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

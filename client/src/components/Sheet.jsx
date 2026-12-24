import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import usePageTitle from "../hooks/usePageTitle";
import { cn } from "../lib/cn";

/** Everything below the top bar. */
export function Page({ className, children }) {
  return (
    <main
      className={cn(
        "mx-auto w-full max-w-[72rem] pb-16 px-3 sm:px-6 print:p-0 print:max-w-none",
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
        "bg-sheet rounded-3xl shadow-sheet px-5 sm:px-10 lg:px-14 py-8 sm:py-12",
        "print:shadow-none print:p-0",
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

/** The heading of a page made of cards. It sits on the background, above them. */
export function PageHeader({ back, title, pageTitle, intro, actions }) {
  usePageTitle(pageTitle ?? title);

  return (
    <header className="flex flex-col gap-4 px-2 pt-5 pb-7 sm:pt-8 sm:pb-8 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {back && <BackLink {...back} />}
        <h1 className="text-[30px] sm:text-[38px] leading-[1.12] font-bold tracking-[-0.025em] break-words">{title}</h1>
        {intro && <p className="mt-2.5 text-[17px] text-muted max-w-[60ch]">{intro}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0 print:hidden">{actions}</div>}
    </header>
  );
}

function BackLink({ to, label }) {
  return (
    <Link to={to} className="inline-flex items-center gap-1.5 mb-3 text-[15px] text-faint hover:text-ink print:hidden">
      <ArrowLeft className="size-4" />
      {label}
    </Link>
  );
}

/** `actions` are buttons, left out of print. `aside` is content and does print. */
export function SheetHeader({ back, title, pageTitle, intro, actions, aside }) {
  usePageTitle(pageTitle ?? title);

  return (
    <header className="pb-8 sm:pb-10 print:pb-4">
      {back && <BackLink {...back} />}
      <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between print:flex-row print:justify-between">
        <div className="min-w-0">
          <h1 className="text-[30px] sm:text-[38px] print:text-[28px] leading-[1.15] font-semibold tracking-[-0.02em] break-words">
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

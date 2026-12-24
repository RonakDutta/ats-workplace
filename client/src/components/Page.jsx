import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import usePageTitle from "../hooks/usePageTitle";
import { cn } from "../lib/cn";

/** Everything below the top bar. */
export function Page({ children }) {
  return (
    <main className="mx-auto w-full max-w-[72rem] pb-16 px-3 sm:px-6 print:p-0 print:max-w-none">{children}</main>
  );
}

/** The heading of a page. It sits on the background, above the cards. */
export function PageHeader({ back, title, pageTitle, intro, actions }) {
  usePageTitle(pageTitle ?? title);

  return (
    <header className="flex flex-col gap-4 px-2 pt-5 pb-7 sm:pt-8 sm:pb-8 md:flex-row md:items-end md:justify-between print:p-0 print:pb-3">
      <div className="min-w-0">
        {back && (
          <Link
            to={back.to}
            className="inline-flex items-center gap-1.5 mb-3 text-[15px] text-faint hover:text-ink print:hidden"
          >
            <ArrowLeft className="size-4" />
            {back.label}
          </Link>
        )}
        <h1 className="text-[30px] sm:text-[38px] leading-[1.12] font-bold tracking-[-0.025em] break-words print:text-[26px]">
          {title}
        </h1>
        {intro && <div className="mt-2.5 text-[17px] text-muted max-w-[60ch] print:mt-1">{intro}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0 print:hidden">{actions}</div>}
    </header>
  );
}

/** Main cards on the left, supporting ones on the right. One column on phones and paper. */
export function Columns({ children, side, stickySide }) {
  return (
    <div className="grid grid-cols-1 gap-5 items-start lg:grid-cols-[minmax(0,1fr)_22rem] print:block">
      <div className="space-y-5 min-w-0 print:space-y-0">{children}</div>
      <div
        className={cn(
          "space-y-5 min-w-0 print:space-y-0 print:grid print:grid-cols-2 print:gap-x-10",
          stickySide && "lg:sticky lg:top-5 lg:max-h-[calc(100dvh-2.5rem)] lg:overflow-y-auto lg:rounded-3xl",
        )}
      >
        {side}
      </div>
    </div>
  );
}

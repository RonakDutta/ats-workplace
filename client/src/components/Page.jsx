import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import usePageTitle from "../hooks/usePageTitle";
import { LoadError } from "./ui/EmptyState";
import Skeleton from "./ui/Skeleton";
import { cn } from "../lib/cn";

/** Everything beside the sidebar. `narrow` is for pages that are one form. */
export function Page({ narrow, children }) {
  return (
    <main className={cn("@container mx-auto w-full px-4 sm:px-8 pb-[calc(4rem+env(safe-area-inset-bottom,0px))] print:p-0 print:max-w-none", narrow ? "max-w-[52rem]" : "max-w-[78rem]")}>
      {children}
    </main>
  );
}

/** The heading of a page. `crumbs` are the pages above this one, as `{ to, label }`. `mark` sits before the title. */
export function PageHeader({ crumbs, mark, title, intro, actions }) {
  usePageTitle(title);
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3.5 pt-6 sm:pt-8 pb-5 print:p-0 print:pb-3">
      <div className="min-w-0 max-w-full">
        {crumbs && (
          <nav aria-label="Breadcrumb" className="mb-1.5 print:hidden">
            <ol className="flex flex-wrap items-center gap-x-1 text-[13px] text-faint">
              {crumbs.map(({ to, label }) => (
                <li key={to} className="inline-flex items-center gap-1 min-w-0">
                  <Link to={to} className="inline-flex items-center min-h-9 pointer-fine:min-h-0 truncate max-w-64 hover:text-ink">
                    {label}
                  </Link>
                  <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
                </li>
              ))}
            </ol>
          </nav>
        )}
        <div className="flex items-center gap-3.5">
          {mark}
          <div className="min-w-0">
            <h1 className="text-[24px] sm:text-[28px] leading-tight font-bold tracking-[-0.025em] break-words">{title}</h1>
            {intro && <div className="mt-1 text-muted max-w-[65ch]">{intro}</div>}
          </div>
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 print:hidden">{actions}</div>}
    </header>
  );
}

/** Main content on the left, supporting cards on the right. One column on phones and paper. */
export function Columns({ children, side }) {
  return (
    <div className="grid grid-cols-1 gap-4 items-start @4xl:grid-cols-[minmax(0,1fr)_21rem] print:block print:space-y-4">
      <div className="space-y-4 min-w-0">{children}</div>
      <div className="space-y-4 min-w-0">{side}</div>
    </div>
  );
}

/** Stands in for a whole page while its data loads, or when loading failed. */
export function PageStatus({ title, failed, what, onRetry }) {
  return (
    <Page>
      <PageHeader title={title} />
      {failed ? (
        <LoadError what={what} onRetry={onRetry} />
      ) : (
        <div role="status" aria-label="Loading" className="space-y-4">
          <Skeleton className="h-22" />
          <Skeleton className="h-72" />
        </div>
      )}
    </Page>
  );
}

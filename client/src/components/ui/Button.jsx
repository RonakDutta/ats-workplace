import React from "react";
import { Link } from "react-router-dom";
import { cn } from "../../lib/cn";

const VARIANTS = {
  primary: "bg-primary text-on-primary border-primary hover:bg-primary-hover hover:border-primary-hover",
  secondary: "bg-sheet text-ink border-line-strong hover:bg-hover",
  ghost: "bg-transparent text-muted border-transparent hover:bg-hover hover:text-ink",
  danger: "bg-transparent text-danger border-transparent hover:bg-danger-soft",
  solidDanger: "bg-danger text-sheet border-danger hover:opacity-90",
};

const SIZES = {
  sm: "h-8 px-2.5 text-[14px] gap-1.5",
  md: "h-10 px-4 text-[15px] gap-2",
};

function buttonClasses({ variant = "secondary", size = "md", className }) {
  return cn(
    "inline-flex items-center justify-center rounded-xl border font-medium whitespace-nowrap",
    "transition-colors duration-150 disabled:opacity-50 disabled:pointer-events-none",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

/** `loading` disables the button. Its label should say what is happening. */
export default function Button({ variant, size, loading, disabled, className, type = "button", ...props }) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses({ variant, size, className })}
      {...props}
    />
  );
}

/** A link that looks like a button, for going somewhere rather than doing something. */
export function ButtonLink({ variant, size, className, ...props }) {
  return <Link className={buttonClasses({ variant, size, className })} {...props} />;
}

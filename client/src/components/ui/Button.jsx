import React from "react";
import { Link } from "react-router-dom";
import { cn } from "../../lib/cn";

const VARIANTS = {
  primary: "bg-accent text-on-accent border-transparent shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_2px_6px_-1px_rgb(10_80_150/0.4)] hover:bg-accent-hover",
  secondary: "bg-sheet text-ink border-line-strong shadow-raise hover:bg-hover",
  ghost: "bg-transparent text-muted border-transparent hover:bg-hover hover:text-ink",
  danger: "bg-transparent text-danger border-transparent hover:bg-danger-soft",
  solidDanger: "bg-danger text-sheet border-transparent hover:opacity-90",
};

const SIZES = {
  sm: "h-9.5 pointer-fine:h-8 px-3 pointer-fine:px-2.5 text-[13px] gap-1.5",
  md: "h-11 pointer-fine:h-9 px-3.5 text-[14px] gap-2",
  lg: "h-12.5 px-5.5 text-[16px] gap-2",
};

function buttonClasses({ variant = "secondary", size = "md", className }) {
  return cn(
    "inline-flex items-center justify-center rounded-lg border font-medium whitespace-nowrap",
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

/** A square button with only an icon. `label` is read out and shown on hover. */
export const IconButton = React.forwardRef(function IconButton(
  { icon: Icon, label, className, type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex items-center justify-center size-10 pointer-fine:size-8 shrink-0 rounded-md text-faint",
        "transition-colors duration-150 hover:bg-fill hover:text-ink disabled:opacity-40 disabled:pointer-events-none",
        className,
      )}
      {...props}
    >
      <Icon className="size-4.5" />
    </button>
  );
});

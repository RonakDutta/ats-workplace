import React from "react";
import { ChevronDown, Eye, EyeOff, Search } from "lucide-react";
import { cn } from "../../lib/cn";

function control(invalid) {
  return cn(
    "rounded-lg border bg-sheet text-ink placeholder:text-faint transition-colors duration-150",
    "focus:outline-2 focus:outline-offset-0 focus:outline-accent disabled:bg-sunken disabled:text-faint",
    invalid ? "border-danger" : "border-line-strong hover:border-faint",
  );
}

export function Input({ className, invalid, ...props }) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={cn(control(invalid), "w-full h-11 pointer-fine:h-9 px-3 text-[16px] sm:text-[14px]", className)}
      {...props}
    />
  );
}

export function Textarea({ className, invalid, ...props }) {
  return (
    <textarea
      aria-invalid={invalid || undefined}
      className={cn(control(invalid), "w-full px-3 py-2.5 text-[16px] sm:text-[14px] leading-relaxed resize-y", className)}
      {...props}
    />
  );
}

export function Select({ className, ...props }) {
  return (
    <span className={cn("relative inline-flex", className)}>
      <select className={cn(control(false), "w-full h-11 pointer-fine:h-9 pl-3 pr-8 appearance-none text-[16px] sm:text-[14px]")} {...props} />
      <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 size-4 text-faint pointer-events-none" />
    </span>
  );
}

export function SearchInput({ label, className, ...props }) {
  return (
    <div className={cn("relative", className)}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-faint pointer-events-none" />
      <Input type="search" aria-label={label} placeholder={label} className="pl-9" {...props} />
    </div>
  );
}

/** Password style input with a button to reveal what was typed. */
export function SecretInput({ what, ...props }) {
  const [visible, setVisible] = React.useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <div className="relative">
      <Input type={visible ? "text" : "password"} {...props} className="pr-11" />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={`${visible ? "Hide" : "Show"} ${what}`}
        className="absolute right-1 top-1/2 -translate-y-1/2 size-9 pointer-fine:size-8 rounded-md flex items-center justify-center text-faint hover:text-ink hover:bg-hover"
      >
        <Icon className="size-4" />
      </button>
    </div>
  );
}

export function Field({ label, hint, error, htmlFor, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block mb-1.5 font-medium">
        {label}
      </label>
      {children}
      {(error || hint) && (
        <p className={cn("mt-1.5 text-[13px]", error ? "text-danger" : "text-faint")}>{error || hint}</p>
      )}
    </div>
  );
}

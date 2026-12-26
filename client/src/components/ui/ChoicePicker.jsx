import React from "react";
import { ChevronDown } from "lucide-react";
import Menu, { MenuItem } from "./Menu";
import { cn } from "../../lib/cn";

/**
 * Picks one of a few options, such as a decision or the stage of an application.
 * The chosen one is marked with its highlighter. Each option is `{ id, label, tone }`.
 */

/** All options side by side on wider screens, or tidy wrapped pills on narrow ones. */
export function ChoiceGroup({ label, options, value, onChange }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap gap-1.5 sm:gap-0 sm:w-fit max-w-full sm:rounded-lg sm:border sm:border-line-strong sm:overflow-hidden"
    >
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={option.id === value}
          onClick={() => onChange(option.id)}
          className={cn(
            "min-h-9.5 sm:h-9 px-3 sm:px-3.5 rounded-lg sm:rounded-none border sm:border-0 sm:-ml-px sm:border-l text-[14px] sm:text-[14.5px] whitespace-nowrap transition-colors duration-150 focus-visible:-outline-offset-2",
            option.tone,
            option.id === value
              ? "bg-tone text-on-tone border-transparent font-bold"
              : "text-muted border-line-strong font-medium hover:bg-hover hover:text-ink",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

/** The current option, opening a menu of the others. `text` replaces the option where it is already clear. */
export function ChoiceMenu({ label, options, value, onChange, text }) {
  return (
    <Menu
      width={176}
      trigger={(props) => (
        <button
          {...props}
          type="button"
          aria-label={`${label}: ${find(options, value).label}`}
          className="group/choice inline-flex items-center gap-1 min-h-9 pointer-fine:min-h-8 px-1 -mx-1 rounded-md whitespace-nowrap"
        >
          {text ? <span className="text-[14px] text-muted">{text}</span> : <ChoiceLabel options={options} value={value} />}
          <ChevronDown className="size-4 text-faint group-hover/choice:text-ink" />
        </button>
      )}
    >
      {options.map((option) => (
        <MenuItem key={option.id} selected={option.id === value} onClick={() => onChange(option.id)}>
          {option.label}
        </MenuItem>
      ))}
    </Menu>
  );
}

/** One option as a highlighted word. */
export function ChoiceLabel({ options, value }) {
  const { label, tone } = find(options, value);
  return <span className={cn("swipe px-1.5 py-px text-[14px] font-semibold", tone)}>{label}</span>;
}

const find = (options, value) => options.find(({ id }) => id === value) ?? options[0];

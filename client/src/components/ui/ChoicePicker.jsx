import React from "react";
import { ChevronDown } from "lucide-react";
import Menu, { MenuItem } from "./Menu";
import { cn } from "../../lib/cn";

/**
 * Picks one of a few options, such as a decision or the stage of an application.
 * The chosen one is marked with its highlighter. Each option is `{ id, label, tone }`.
 */

/** All options side by side, joined into one control. */
export function ChoiceGroup({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex w-fit max-w-full flex-wrap rounded-lg border border-line-strong overflow-hidden">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={option.id === value}
          onClick={() => onChange(option.id)}
          className={cn(
            "h-9 px-2.5 sm:px-3.5 -ml-px border-l border-line-strong text-[14px] sm:text-[14.5px] transition-colors duration-150 focus-visible:-outline-offset-2",
            option.tone,
            option.id === value ? "bg-tone text-on-tone font-bold" : "text-muted font-medium hover:bg-hover hover:text-ink",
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
          className="group/choice inline-flex items-center gap-1 h-8 rounded-md whitespace-nowrap"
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

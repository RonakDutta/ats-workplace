import React from "react";
import { ChevronDown } from "lucide-react";
import Badge from "./Badge";
import Menu, { MenuItem } from "./Menu";

/** The current option, opening a menu of the others. Each option is `{ id, label, tone }`. */
export default function ChoiceMenu({ label, options, value, onChange }) {
  const current = options.find(({ id }) => id === value) ?? options[0];
  return (
    <Menu
      width={168}
      align="start"
      trigger={(props) => (
        <button
          {...props}
          type="button"
          aria-label={`${label}: ${current.label}`}
          className="group/choice inline-flex items-center gap-1 min-h-9 pointer-fine:min-h-7 rounded-md whitespace-nowrap"
        >
          <Badge tone={current.tone} dot>
            {current.label}
            <ChevronDown className="size-3.5 -mr-0.5 opacity-60 group-hover/choice:opacity-100" />
          </Badge>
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

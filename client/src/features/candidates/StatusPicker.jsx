import React from "react";
import { Check, ChevronDown, Circle, CircleHelp, X } from "lucide-react";
import Menu, { MenuItem } from "../../components/ui/Menu";
import Segmented from "../../components/ui/Segmented";
import { STATUSES, displayName, statusLabel } from "../../lib/candidates";
import { cn } from "../../lib/cn";

const LOOKS = {
  new: { icon: Circle, color: "text-ink" },
  shortlisted: { icon: Check, color: "text-accent" },
  maybe: { icon: CircleHelp, color: "text-caution" },
  rejected: { icon: X, color: "text-faint" },
};

/** All four decisions side by side, for the candidate report. */
export function StatusPicker({ value, onChange }) {
  return (
    <Segmented
      label="Decision"
      value={value}
      onChange={onChange}
      options={STATUSES.map(({ id, label }) => ({ value: id, label, icon: LOOKS[id].icon }))}
    />
  );
}

/** The current decision, opening a menu to change it. For table rows. */
export function StatusMenu({ candidate, onChange }) {
  const { icon: Icon, color } = LOOKS[candidate.status] ?? LOOKS.new;
  return (
    <Menu
      width={176}
      trigger={(props) => (
        <button
          {...props}
          type="button"
          aria-label={`Decision for ${displayName(candidate)}: ${statusLabel(candidate.status)}`}
          className={cn(
            "inline-flex items-center gap-1.5 h-9 px-2 -ml-2 rounded-[3px] text-[15px] whitespace-nowrap hover:bg-fill",
            color,
          )}
        >
          <Icon className="size-4" />
          <span className="max-sm:sr-only">{statusLabel(candidate.status)}</span>
          <ChevronDown className="size-3.5 text-faint" />
        </button>
      )}
    >
      {STATUSES.map(({ id, label }) => (
        <MenuItem
          key={id}
          icon={LOOKS[id].icon}
          selected={candidate.status === id}
          onClick={() => onChange(candidate, id)}
        >
          {label}
        </MenuItem>
      ))}
    </Menu>
  );
}

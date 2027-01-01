import React from "react";
import { FileText, Users } from "lucide-react";
import { cn } from "../../lib/cn";

const TYPES = [
  { value: "seeker", label: "I'm looking for a job", detail: "Score my own resume", icon: FileText },
  { value: "recruiter", label: "I'm hiring", detail: "Rank resumes for a role", icon: Users },
];

export default function AccountTypePicker({ value, onChange, disabled }) {
  return (
    <fieldset disabled={disabled} className="grid gap-2">
      <legend className="sr-only">What will you use this for?</legend>
      {TYPES.map(({ value: type, label, detail, icon: Icon }) => (
        <label
          key={type}
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg border cursor-pointer transition-colors duration-150",
            "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent",
            value === type ? "border-accent bg-accent-soft" : "border-line-strong bg-sheet hover:bg-hover",
          )}
        >
          <input
            type="radio"
            name="account-type"
            value={type}
            checked={value === type}
            onChange={() => onChange(type)}
            className="sr-only"
          />
          <Icon className={cn("size-5 shrink-0", value === type ? "text-accent" : "text-faint")} />
          <span className="min-w-0">
            <span className="block font-medium leading-snug">{label}</span>
            <span className="block text-[13px] text-faint">{detail}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}

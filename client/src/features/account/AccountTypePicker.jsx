import React from "react";
import { FileText, Users } from "lucide-react";
import { cn } from "../../lib/cn";

const TYPES = [
  { value: "seeker", label: "I'm looking for a job", detail: "Check my resume against jobs", icon: FileText },
  { value: "recruiter", label: "I'm hiring", detail: "Rank resumes for a role", icon: Users },
];

export default function AccountTypePicker({ value, onChange, disabled, stacked }) {
  return (
    <fieldset disabled={disabled} className={cn("grid gap-3", !stacked && "sm:grid-cols-2")}>
      <legend className="sr-only">What will you use this for?</legend>
      {TYPES.map(({ value: type, label, detail, icon: Icon }) => (
        <label
          key={type}
          className={cn(
            "flex flex-row items-center gap-3 p-3.5 sm:p-4 rounded-xl border-2 cursor-pointer transition-colors duration-150",
            !stacked && "sm:flex-col sm:items-start",
            "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent",
            value === type ? "border-accent bg-accent-soft" : "border-line hover:border-line-strong",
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
            <span className="block font-semibold leading-snug">{label}</span>
            <span className="block text-[14px] text-muted">{detail}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}

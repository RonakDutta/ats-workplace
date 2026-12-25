import React from "react";

/** One tick for each must-have skill: filled when it was found, hollow when it was not. */
export default function SkillTicks({ matched, missing }) {
  const found = matched ?? [];
  const gaps = missing ?? [];
  const total = found.length + gaps.length;
  if (total === 0) return null;

  return (
    <span
      className="inline-flex items-center gap-2"
      title={[found.length && `Found: ${found.join(", ")}`, gaps.length && `Missing: ${gaps.join(", ")}`]
        .filter(Boolean)
        .join("\n")}
    >
      <span aria-hidden="true" className="flex gap-[3px]">
        {found.map((skill) => (
          <span key={skill} className="tone-green w-[5px] h-4 rounded-[2px] bg-tone-mark" />
        ))}
        {gaps.map((skill) => (
          <span key={skill} className="tone-pink w-[5px] h-4 rounded-[2px] border border-tone-mark" />
        ))}
      </span>
      <span className="text-[14px] text-faint tabular-nums whitespace-nowrap">
        {found.length} of {total}
        <span className="sr-only"> skills found</span>
      </span>
    </span>
  );
}

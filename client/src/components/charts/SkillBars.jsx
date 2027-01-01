import React, { useState } from "react";
import Legend from "./Legend";
import Tip from "./Tip";

/**
 * Skills that were asked for, split into found and missing. `rows` come from
 * `countSkills`, and `foundLabel` and `missingLabel` name the two halves.
 */
export default function SkillBars({ rows, foundLabel, missingLabel }) {
  const [active, setActive] = useState(null);
  const max = Math.max(...rows.map(({ found, missing }) => found + missing));
  const parts = [
    { key: "found", label: foundLabel, tone: "tone-info" },
    { key: "missing", label: missingLabel, tone: "tone-gap" },
  ];

  return (
    <div>
      <Legend items={parts} />
      <ol className="mt-3">
        {rows.map((row) => {
          const total = row.found + row.missing;
          return (
            <li
              key={row.skill}
              tabIndex={0}
              aria-label={`${row.skill}: ${foundLabel} ${row.found}, ${missingLabel} ${row.missing}`}
              onPointerEnter={() => setActive(row.skill)}
              onPointerLeave={() => setActive(null)}
              onFocus={() => setActive(row.skill)}
              onBlur={() => setActive(null)}
              className="relative grid grid-cols-[7rem_minmax(0,1fr)_1.5rem] sm:grid-cols-[9rem_minmax(0,1fr)_1.5rem] items-center gap-3 h-8 rounded-md hover:bg-hover"
            >
              <span className="truncate">{row.skill}</span>
              <span aria-hidden="true" className="grow-x flex gap-0.5 h-4.5 rounded-sm overflow-hidden" style={{ width: `${(total / max) * 100}%` }}>
                {parts
                  .filter(({ key }) => row[key] > 0)
                  .map(({ key, tone }) => (
                    <span key={key} className={`${tone} bar-y`} style={{ flexGrow: row[key] }} />
                  ))}
              </span>
              <span className="text-right text-muted tabular-nums">{total}</span>
              {active === row.skill && (
                <Tip x={0.6} top={-46}>
                  {parts.map(({ key, label, tone }) => (
                    <p key={key} className={`${tone} flex items-center gap-2`}>
                      <span className="w-2.5 h-0.5 rounded-sm bg-tone-mark" />
                      <span className="font-semibold tabular-nums">{row[key]}</span>
                      <span className="text-muted">{label}</span>
                    </p>
                  ))}
                </Tip>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

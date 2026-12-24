import React from "react";
import { Chip, Chips } from "../../components/Card";

/** Skills under a small label. Renders nothing when there are none. */
export default function SkillGroup({ label, skills, tone }) {
  if (skills.length === 0) return null;
  return (
    <div className="not-first:mt-5 print:not-first:mt-3">
      <p className="mb-2.5 text-[15px] text-faint print:mb-1">{label}</p>
      <Chips>
        {skills.map((skill) => (
          <Chip key={skill} tone={tone}>
            {skill}
          </Chip>
        ))}
      </Chips>
    </div>
  );
}

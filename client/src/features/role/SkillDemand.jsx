import React from "react";
import Bar from "../../components/ui/Bar";

/** For each skill the role asks for, how many of the candidates have it. */
export default function SkillDemand({ candidates }) {
  const rows = countSkills(candidates);
  if (rows.length === 0) return <p className="text-muted">Score a resume to see which skills people bring.</p>;

  return (
    <dl className="space-y-3">
      {rows.map(({ skill, found, asked }) => (
        <div key={skill}>
          <div className="flex justify-between gap-4 mb-1">
            <dt className="font-medium min-w-0 break-words">{skill}</dt>
            <dd className="text-[14px] text-faint tabular-nums shrink-0 whitespace-nowrap">
              {found} of {asked}
            </dd>
          </div>
          <Bar value={found} max={asked} tone="tone-green" label={`${skill}: ${found} of ${asked} candidates`} />
        </div>
      ))}
    </dl>
  );
}

function countSkills(candidates) {
  const skills = new Map();
  const count = (names, found) => {
    for (const skill of names ?? []) {
      const row = skills.get(skill) ?? { skill, found: 0, asked: 0 };
      skills.set(skill, { skill, found: row.found + found, asked: row.asked + 1 });
    }
  };
  for (const candidate of candidates) {
    count(candidate.matched_skills, 1);
    count(candidate.missing_skills, 0);
  }
  return [...skills.values()].sort((a, b) => b.found / b.asked - a.found / a.asked || a.skill.localeCompare(b.skill));
}

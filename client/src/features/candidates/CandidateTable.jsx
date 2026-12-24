import React from "react";
import { Link } from "react-router-dom";
import Score from "../../components/Score";
import { StatusMenu } from "./StatusPicker";
import { candidatePath, displayName, formatYears, skillCoverage } from "../../lib/candidates";

/**
 * Candidates as ruled rows. The whole row opens the report. Pass `selected` and
 * `onSelect` to add checkboxes for comparing, and `showRole` to name the role.
 */
export default function CandidateTable({ candidates, onStatusChange, selected, onSelect, showRole }) {
  return (
    <table className="w-full text-left">
      <thead className="sr-only sm:not-sr-only">
        <tr className="text-[14px] text-faint border-b border-line-strong">
          {onSelect && (
            <th className="w-9 pb-2 font-normal">
              <span className="sr-only">Compare</span>
            </th>
          )}
          <th className="pb-2 font-normal">Candidate</th>
          <th className="w-32 pb-2 font-normal">Match</th>
          <th className="w-36 pb-2 font-normal">Decision</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line max-sm:border-t max-sm:border-line">
        {candidates.map((candidate) => (
          <tr key={candidate.id} className="relative hover:bg-hover">
            {onSelect && (
              <td className="py-3.5 pr-3 align-top">
                <input
                  type="checkbox"
                  checked={selected.includes(candidate.id)}
                  onChange={() => onSelect(candidate.id)}
                  aria-label={`Compare ${displayName(candidate)}`}
                  className="relative z-10 size-4.5 mt-1 accent-accent cursor-pointer"
                />
              </td>
            )}
            <td className="py-3.5 pr-4 align-top">
              <Link
                to={candidatePath(candidate)}
                className="text-[17px] font-semibold break-words after:absolute after:inset-0 hover:text-accent"
              >
                {displayName(candidate)}
              </Link>
              <p className="text-[14px] text-faint">{describe(candidate, showRole)}</p>
            </td>
            <td className="py-3.5 pr-3 align-top">
              <Score score={candidate.score} />
            </td>
            <td className="py-3 align-top">
              <div className="relative z-10 w-fit">
                <StatusMenu candidate={candidate} onChange={onStatusChange} />
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function describe(candidate, showRole) {
  const skills = skillCoverage(candidate);
  return [
    showRole && candidate.role_title,
    skills && `${skills} skills`,
    formatYears(candidate.years_experience),
  ]
    .filter(Boolean)
    .join(" · ");
}

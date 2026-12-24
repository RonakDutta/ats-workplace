import React from "react";
import { Link } from "react-router-dom";
import ScoreRing from "../../components/ScoreRing";
import { StatusMenu } from "./StatusPicker";
import { candidatePath, displayName, formatYears, skillCoverage } from "../../lib/candidates";
import { tierFor } from "../../lib/score";
import { cn } from "../../lib/cn";

/**
 * Candidates as rows that open their report. Everything but `candidates` is
 * optional: `onStatusChange` adds the decision menu, `selected` and `onSelect`
 * add checkboxes for comparing, `showRole` names the role, `showSummary` adds
 * the summary.
 */
export default function CandidateList({ candidates, onStatusChange, selected, onSelect, showRole, showSummary }) {
  return (
    <ul className="-mx-3 space-y-1">
      {candidates.map((candidate) => {
        const tier = tierFor(candidate.score);
        const facts = describe(candidate);
        return (
          <li
            key={candidate.id}
            className="relative flex items-center gap-3 sm:gap-5 p-3 rounded-2xl transition-colors duration-150 hover:bg-hover"
          >
            {onSelect && (
              <input
                type="checkbox"
                checked={selected.includes(candidate.id)}
                onChange={() => onSelect(candidate.id)}
                aria-label={`Compare ${displayName(candidate)}`}
                className="relative z-10 size-4.5 shrink-0 accent-accent cursor-pointer"
              />
            )}
            <ScoreRing score={candidate.score} />
            <div className="flex-1 min-w-0">
              <Link
                to={candidatePath(candidate)}
                className="text-[17px] font-semibold break-words after:absolute after:inset-0"
              >
                {displayName(candidate)}
              </Link>
              <p className="text-[15px] text-muted">
                <span className={cn("font-medium", tier.color)}>{tier.label}</span>
                {facts && ` · ${facts}`}
              </p>
              {showRole && <p className="text-[15px] text-faint break-words">{candidate.role_title}</p>}
              {showSummary && <p className="mt-1 text-[15px] text-faint line-clamp-2">{candidate.ai_summary}</p>}
            </div>
            {onStatusChange && (
              <div className="relative z-10 shrink-0 sm:w-36">
                <StatusMenu candidate={candidate} onChange={onStatusChange} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function describe(candidate) {
  const skills = skillCoverage(candidate);
  return [skills && `${skills} skills`, formatYears(candidate.years_experience)].filter(Boolean).join(" · ");
}

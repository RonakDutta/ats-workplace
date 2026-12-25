import React from "react";
import Board from "../../components/Board";
import Score from "../../components/Score";
import SkillTicks from "../../components/SkillTicks";
import DecisionMenu from "./DecisionMenu";
import { STATUSES, displayName, formatYears } from "../../lib/candidates";
import { cn } from "../../lib/cn";

/** Candidates in a column for each decision. Dragging a card changes the decision. */
export default function CandidateBoard({ candidates, activeId, onOpen, actions }) {
  return (
    <Board
      columns={STATUSES}
      items={candidates}
      columnOf={({ status }) => status}
      onMove={(candidate, status) => actions.setStatus([candidate], status)}
      emptyText="Drag someone here"
      renderCard={(candidate) => (
        <article
          className={cn(
            "relative p-3 rounded-lg bg-sheet shadow-paper",
            candidate.id === activeId && "outline-2 outline-accent",
          )}
        >
          <div className="flex items-start gap-3">
            <Score value={candidate.score} />
            <div className="min-w-0">
              <button
                type="button"
                onClick={() => onOpen(candidate.id)}
                className="block text-left font-semibold leading-snug break-words after:absolute after:inset-0 after:rounded-lg"
              >
                {displayName(candidate)}
              </button>
              <p className="text-[14px] text-faint">{formatYears(candidate.years_experience) ?? "Experience not found"}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
            <SkillTicks matched={candidate.matched_skills} missing={candidate.missing_skills} />
            <span className="relative z-10">
              <DecisionMenu text="Move" candidate={candidate} onChange={actions.setStatus} />
            </span>
          </div>
        </article>
      )}
    />
  );
}

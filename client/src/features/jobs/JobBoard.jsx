import React from "react";
import { Link } from "react-router-dom";
import Board from "../../components/Board";
import Score from "../../components/Score";
import StageMenu from "./StageMenu";
import { STAGES } from "../../lib/jobs";

/** Jobs in a column for each stage. Dragging a card changes the stage. */
export default function JobBoard({ jobs, onStage }) {
  return (
    <Board
      columns={STAGES}
      items={jobs}
      columnOf={({ stage }) => stage}
      onMove={onStage}
      emptyText="Drag a job here"
      renderCard={(job) => (
        <article className="relative p-3 rounded-lg bg-sheet shadow-paper">
          <div className="flex items-start gap-3">
            <Score value={job.score} />
            <div className="min-w-0">
              <Link
                to={`/job/${job.id}`}
                draggable="false"
                className="block font-semibold leading-snug break-words after:absolute after:inset-0 after:rounded-lg"
              >
                {job.title}
              </Link>
              <p className="text-[14px] text-faint truncate">{job.resume_name ?? "Not checked yet"}</p>
            </div>
          </div>
          <div className="relative z-10 w-fit ml-auto -mb-1">
            <StageMenu text="Move" job={job} onChange={onStage} />
          </div>
        </article>
      )}
    />
  );
}

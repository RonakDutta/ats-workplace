import React from "react";
import { ScoreMeter } from "../../components/Score";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import { cn } from "../../lib/cn";

/** The same job with each resume. Opening another one changes the report on the page. */
export default function ResumeComparison({ job, scoringId, onShow, onScore }) {
  return (
    <Card flush title="Which resume to send" hint="This job, scored with each one" className="print:hidden">
      <ul className="divide-y divide-line">
        {job.scores.map(({ resume_id, resume_name, score }) => {
          const shown = resume_id === job.resume_id;
          return (
            <li key={resume_id} className={cn("flex items-center justify-between gap-3 min-h-14 px-5 py-2", shown && "bg-accent-soft")}>
              <span className="min-w-0">
                <span className="block font-medium truncate">{resume_name}</span>
                {score !== null &&
                  (shown ? (
                    <span className="text-[13px] text-faint">Shown here</span>
                  ) : (
                    <button type="button" onClick={() => onShow(resume_id)} className="link text-[13px] min-h-10 pointer-fine:min-h-7">
                      Show this report
                    </button>
                  ))}
              </span>
              {score !== null ? (
                <ScoreMeter value={score} />
              ) : (
                <Button size="sm" loading={scoringId === resume_id} disabled={scoringId !== null} onClick={() => onScore(resume_id)}>
                  {scoringId === resume_id ? "Scoring" : "Score it"}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

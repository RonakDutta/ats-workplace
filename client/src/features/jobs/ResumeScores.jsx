import React from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import Card from "../../components/Card";
import Score from "../../components/Score";
import Button from "../../components/ui/Button";
import ProgressBar from "../../components/ui/ProgressBar";
import { cn } from "../../lib/cn";
import { plural } from "../../lib/format";

/**
 * Every resume's score for one job, best first. Choosing one makes it the
 * resume for this job, and the report on the page follows.
 */
export default function ResumeScores({ job, progress, onUse, onCheck }) {
  const waiting = job.scores.filter(({ needs_check }) => needs_check).length;
  const best = job.scores[0];

  return (
    <Card
      title="Your resumes"
      hint={job.scores.length > 1 ? "Pick the one you want to send" : "Add another to see which one fits better"}
      className="print:hidden"
    >
      <ul className="space-y-1 -mx-2">
        {job.scores.map(({ resume_id, resume_name, score, needs_check }) => {
          const used = resume_id === job.resume_id;
          return (
            <li key={resume_id}>
              <button
                type="button"
                aria-pressed={used}
                disabled={score === null}
                onClick={() => onUse(resume_id)}
                className={cn(
                  "w-full flex items-center gap-3 p-2 rounded-lg text-left transition-colors duration-150",
                  used ? "bg-accent-soft" : "hover:bg-hover disabled:hover:bg-transparent",
                )}
              >
                <Score value={score} />
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold truncate">{resume_name}</span>
                  <span className="block text-[14px] text-faint">{describe({ score, needs_check, behind: best.score - score })}</span>
                </span>
                {used && <Check aria-label="Used for this job" className="size-5 shrink-0 text-accent" />}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-4">
        {progress ? (
          <ProgressBar {...progress} />
        ) : waiting > 0 ? (
          <Button variant="primary" onClick={onCheck} className="w-full">
            Check {plural(waiting, "resume")}
          </Button>
        ) : (
          <Link to="/resumes" className="link">
            Manage resumes
          </Link>
        )}
      </div>
    </Card>
  );
}

function describe({ score, needs_check, behind }) {
  if (score === null) return "Not checked yet";
  if (needs_check) return "Score is out of date";
  return behind === 0 ? "Best match" : `${plural(behind, "point")} behind`;
}

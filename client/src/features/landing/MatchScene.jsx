import React from "react";
import { Check, X } from "lucide-react";
import { ScoreGauge } from "../../components/Score";
import { cn } from "../../lib/cn";

/** One after another, as if someone were reading. */
const wait = (seconds) => ({ animationDelay: `${seconds}s` });

/** A line of the resume, with the words that count marked as they are read. */
function Line({ before, skill, after, at }) {
  return (
    <p className="leading-[1.5]">
      {before}
      <span className="read tone-good rounded-[0.25em] px-[0.2em] -mx-[0.2em] font-semibold" style={wait(at)}>
        {skill}
      </span>
      {after}
    </p>
  );
}

function Ask({ skill, found, at }) {
  const Icon = found ? Check : X;
  return (
    <li className="flex items-center gap-[0.6em]">
      <span className={cn("pop flex items-center justify-center size-[1.5em] rounded-[0.45em] bg-tone-soft text-tone-ink", found ? "tone-good" : "tone-bad")} style={wait(at)}>
        <Icon className="size-[0.95em]" strokeWidth={3.2} />
      </span>
      {skill}
    </li>
  );
}

const Bar = ({ className }) => <span className={cn("block h-[0.55em] rounded-[0.3em] bg-fill", className)} />;

const SHEET = "absolute rounded-[1.3em] border border-line bg-sheet shadow-[0_2.2em_4em_-1.6em_rgb(20_70_140/0.42)]";

/**
 * A made-up resume being read against a job post, and the score that comes out.
 * Everything is sized in `em`, so the whole picture scales with its width.
 */
export default function MatchScene({ className }) {
  return (
    <div role="img" aria-label="Example: a resume is read against a job post and scores 84 out of 100" className={cn("@container w-full", className)}>
      <div aria-hidden="true" className="relative h-[39em] text-[2.55cqw] text-ink">
        <div className={cn(SHEET, "rise right-0 top-0 w-[19.5em] p-[1.5em] pl-[5.6em] rotate-[4deg]")} style={wait(0.15)}>
          <p className="text-[0.85em] text-faint">Job post</p>
          <p className="mt-[0.1em] text-[1.2em] font-bold tracking-[-0.02em]">Frontend Engineer</p>
          <ul className="mt-[0.9em] space-y-[0.55em] font-medium">
            <Ask skill="React" found at={1.1} />
            <Ask skill="TypeScript" found at={1.6} />
            <Ask skill="Jest" found at={2.1} />
            <Ask skill="GraphQL" at={2.5} />
          </ul>
        </div>

        <div className={cn(SHEET, "rise left-0 top-[3.2em] w-[23.5em] p-[1.9em] pb-[2.4em] -rotate-[3deg]")}>
          <div className="flex items-center gap-[0.9em]">
            <span className="hue-sky flex items-center justify-center size-[2.9em] rounded-[0.85em] bg-hue-soft text-hue-ink font-bold">SR</span>
            <div>
              <p className="text-[1.35em] leading-tight font-bold tracking-[-0.02em]">Sam Rivera</p>
              <p className="text-faint">Frontend Engineer</p>
            </div>
          </div>
          <Bar className="mt-[1.5em] w-full" />
          <Bar className="mt-[0.6em] w-4/5" />
          <p className="mt-[1.5em] mb-[0.4em] font-bold">Experience</p>
          <div className="space-y-[0.7em] text-muted">
            <Line before="Rebuilt the reporting dashboard in " skill="React" after=", cutting load time by 40%" at={0.9} />
            <Line before="Moved 200 components to " skill="TypeScript" after=" without pausing releases" at={1.4} />
            <Line before="Set up " skill="Jest" after=" tests that run on every change" at={1.9} />
          </div>
          <p className="mt-[1.5em] font-bold">Education</p>
          <Bar className="mt-[0.7em] w-3/5" />
          <Bar className="mt-[0.6em] w-2/5" />
        </div>

        <div className="rise absolute right-[0.6em] bottom-0 w-[17.5em]" style={wait(0.3)}>
          <div className="showpiece relative isolate flex flex-col items-center rounded-[1.5em] border border-line px-[1.4em] pt-[1.3em] pb-[1.2em] overflow-hidden">
            <ScoreGauge value={84} size="size-[11.5em]" />
            <p className="text-[1.3em] leading-tight font-bold tracking-[-0.02em]">Strong match</p>
            <p className="mt-[0.2em] text-[0.95em] text-muted">One gap to close: GraphQL</p>
          </div>
        </div>
      </div>
    </div>
  );
}

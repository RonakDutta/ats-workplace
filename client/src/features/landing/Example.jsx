import React, { useState } from "react";
import Initials from "../../components/Initials";
import { ScoreMeter } from "../../components/Score";
import Showpiece from "../../components/Showpiece";
import Badge from "../../components/ui/Badge";
import Card from "../../components/ui/Card";
import Segmented from "../../components/ui/Segmented";
import { STATUSES } from "../../lib/candidates";
import { cn } from "../../lib/cn";
import { tierFor } from "../../lib/score";
import TalentMap from "../candidates/TalentMap";
import ReportSummary from "../report/ReportSummary";
import SkillsTable from "../report/SkillsTable";
import { JOBS, PEOPLE } from "./samples";

const SIDES = [
  { value: "seeker", label: "Scoring a resume" },
  { value: "recruiter", label: "Hiring" },
];
const LISTED = 6;

/** The real report and the real talent map, with made-up people in them. */
export default function Example() {
  const [side, setSide] = useState("seeker");

  return (
    <section aria-labelledby="example">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div>
          <h2 id="example" className="text-[26px] sm:text-[32px] leading-tight font-bold tracking-[-0.03em]">
            {side === "seeker" ? "One resume, three jobs" : "Ten applicants, one look"}
          </h2>
          <p className="mt-1.5 text-[15px] text-muted max-w-[58ch]">
            {side === "seeker"
              ? "Pick a job and watch the score change. The resume is made up, the report is the one you will get."
              : "Point at a dot to see who it is. The people are made up, the map is the one you will use."}
          </p>
        </div>
        <Segmented label="Show the example for" options={SIDES} value={side} onChange={setSide} />
      </div>
      <div className="mt-6 @container">{side === "seeker" ? <ScoringExample /> : <HiringExample />}</div>
    </section>
  );
}

function ScoringExample() {
  const [id, setId] = useState(JOBS[0].id);
  const { report } = JOBS.find((job) => job.id === id);

  return (
    <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-[17rem_minmax(0,1fr)]">
      <div role="group" aria-label="Job to score against" className="grid content-start gap-2.5 @lg:grid-cols-3 @4xl:grid-cols-1">
        {JOBS.map((job) => {
          const active = job.id === id;
          return (
            <button
              key={job.id}
              type="button"
              aria-pressed={active}
              onClick={() => setId(job.id)}
              className={cn(
                "flex items-center gap-3 min-w-0 p-3.5 rounded-xl border text-left transition-[background-color,border-color,box-shadow] duration-150",
                active ? "bg-sheet border-accent shadow-raise ring-1 ring-accent" : "bg-sheet/60 border-line hover:bg-sheet hover:border-line-strong",
              )}
            >
              <Initials name={job.title} />
              <span className="flex-1 min-w-0">
                <span className="block font-medium truncate">{job.title}</span>
                <span className={cn("block text-[13px] text-tone-ink", tierFor(job.report.score).tone)}>{tierFor(job.report.score).yourLabel}</span>
              </span>
              <span className={cn("text-[20px] font-bold tracking-[-0.03em] text-tone-ink", tierFor(job.report.score).tone)}>{job.report.score}</span>
            </button>
          );
        })}
      </div>
      {/* The key starts the dial again for every job. */}
      <div key={id} className="@container min-w-0 space-y-4">
        <ReportSummary report={report} label={tierFor(report.score).yourLabel} badge={<Badge tone="tone-plain">Example</Badge>} />
        <SkillsTable report={report} />
      </div>
    </div>
  );
}

function HiringExample() {
  return (
    <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <Showpiece>
        <div className="flex items-center gap-3 mb-3">
          <h3 className="text-[17px] font-semibold">Talent map</h3>
          <Badge tone="tone-plain">Example</Badge>
        </div>
        <TalentMap candidates={PEOPLE} linked={false} />
      </Showpiece>
      <Card flush title="Frontend Engineer" hint={`Top ${LISTED} of ${PEOPLE.length} applicants`}>
        <ol className="divide-y divide-line">
          {PEOPLE.slice(0, LISTED).map(({ id, name, score, status }) => {
            const decision = STATUSES.find((item) => item.id === status);
            return (
              <li key={id} className="flex items-center gap-3 px-5 py-2.5">
                <Initials name={name} />
                <span className="flex-1 min-w-0">
                  <span className="block font-medium truncate">{name}</span>
                  <span className={cn("block text-[13px] text-tone-ink", decision.tone)}>{decision.label}</span>
                </span>
                <ScoreMeter value={score} />
              </li>
            );
          })}
        </ol>
      </Card>
    </div>
  );
}

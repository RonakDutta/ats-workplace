import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Check, X } from "lucide-react";
import Initials from "../../components/Initials";
import useWidth from "../../hooks/useWidth";
import { cn } from "../../lib/cn";
import { companyOf } from "../../lib/jobs";

const MAX_JOBS = 12;
const TOTAL_WIDTH = 52;

const CELLS = {
  found: { label: "On your resume", tone: "tone-info", icon: Check, className: "bg-tone-mark text-white" },
  missing: { label: "Missing", tone: "tone-gap", icon: X, className: "bg-tone-soft text-tone-ink ring-1 ring-inset ring-tone-mark/45" },
};

function cellFor(job, skill) {
  if (job.matched_skills?.includes(skill)) return "found";
  if (job.missing_skills?.includes(skill)) return "missing";
  return null;
}

function Mark({ kind, className }) {
  const { tone, icon: Icon, className: look } = CELLS[kind];
  return (
    <span aria-hidden="true" className={cn("flex items-center justify-center rounded-md", tone, look, className)}>
      <Icon className="size-3.5" strokeWidth={3} />
    </span>
  );
}

/**
 * Every must-have against every job, newest job first: what the resume shows
 * and what it lacks. `rows` come from `countSkills`. It shows as many jobs as fit.
 */
export default function SkillGrid({ rows, jobs }) {
  const [ref, width] = useWidth();
  const [active, setActive] = useState(null);
  const small = width < 480;
  const labelWidth = small ? 96 : 168;
  const fitting = Math.max(1, Math.floor(((width ?? 0) - labelWidth - TOTAL_WIDTH) / (small ? 38 : 44)));
  const columns = jobs.slice(0, Math.min(MAX_JOBS, fitting));
  const activeJob = columns.find(({ id }) => id === active);

  return (
    <div ref={ref}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mb-3 text-[13px] text-muted">
        {Object.entries(CELLS).map(([kind, { label }]) => (
          <span key={kind} className="inline-flex items-center gap-1.5">
            <Mark kind={kind} className="size-5" />
            {label}
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="flex items-center justify-center size-5">
            <span className="size-1.5 rounded-full bg-line-strong" />
          </span>
          Not asked for
        </span>
      </div>
      {width > 0 && (
        <table className="w-full table-fixed border-collapse">
          <caption className="sr-only">Must-have skills by job</caption>
          <colgroup>
            <col style={{ width: labelWidth }} />
            {columns.map(({ id }) => (
              <col key={id} />
            ))}
            <col style={{ width: TOTAL_WIDTH }} />
          </colgroup>
          <thead>
            <tr>
              <td className="pr-3 text-[13px] text-faint align-middle" aria-hidden="true">
                <span className="block truncate">{activeJob ? activeJob.title : "Skill"}</span>
              </td>
              {columns.map((job) => (
                <th key={job.id} scope="col" className="pb-2 font-normal">
                  <Link
                    to={`/scores/${job.id}`}
                    aria-label={job.title}
                    title={`${job.title}, scored ${job.score}`}
                    onPointerEnter={() => setActive(job.id)}
                    onPointerLeave={() => setActive(null)}
                    onFocus={() => setActive(job.id)}
                    onBlur={() => setActive(null)}
                    className="flex justify-center rounded-lg"
                  >
                    <Initials name={companyOf(job.title)} />
                  </Link>
                </th>
              ))}
              <th scope="col" className="pb-2 text-right text-[13px] font-normal text-faint">
                Shown
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ skill, found, missing }, row) => (
              <tr key={skill}>
                <th scope="row" className="pr-3 text-left font-medium truncate">
                  {skill}
                </th>
                {columns.map((job, column) => {
                  const kind = cellFor(job, skill);
                  return (
                    <td key={job.id} className={cn("p-[3px] transition-opacity duration-100", active && active !== job.id && "opacity-35")}>
                      {kind ? (
                        <span className="tick-in block" style={{ animationDelay: `${(row + column) * 30}ms` }}>
                          <Mark kind={kind} className="h-7" />
                        </span>
                      ) : (
                        <span aria-hidden="true" className="flex items-center justify-center h-7">
                          <span className="size-1.5 rounded-full bg-line-strong" />
                        </span>
                      )}
                      <span className="sr-only">{kind ? CELLS[kind].label : "Not asked for"}</span>
                    </td>
                  );
                })}
                <td className="text-right text-[13px] text-muted tabular-nums whitespace-nowrap">
                  {found} of {found + missing}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {width > 0 && columns.length < jobs.length && (
        <p className="mt-3 text-[13px] text-faint">
          Showing the newest {columns.length} of {jobs.length} jobs. The counts cover all of them.
        </p>
      )}
    </div>
  );
}

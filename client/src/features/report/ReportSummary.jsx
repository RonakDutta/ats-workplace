import React from "react";
import Meter from "../../components/charts/Meter";
import { ScoreGauge } from "../../components/Score";
import Showpiece from "../../components/Showpiece";

const count = (list) => list?.length ?? 0;

/**
 * The top of every report: the score, what it means, and what it is made of.
 * `report` is a candidate or a job seeker's scored job.
 */
export default function ReportSummary({ report, label, badge, children }) {
  const { breakdown } = report;
  const must = count(report.matched_skills) + count(report.missing_skills);
  const nice = count(report.matched_preferred) + count(report.missing_preferred);
  const skillShare = breakdown && Math.round(breakdown.keyword_weight * 100);

  return (
    <Showpiece>
      <div className="grid justify-items-center gap-x-9 gap-y-5 @2xl:grid-cols-[auto_minmax(0,1fr)] @2xl:items-center">
        <ScoreGauge value={report.score} />
        <div className="w-full">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="text-[24px] leading-tight font-semibold tracking-[-0.02em]">{label}</p>
            {badge}
          </div>
          {report.ai_summary && <p className="mt-1.5 text-muted max-w-[62ch]">{report.ai_summary}</p>}
          {children && <div className="mt-4">{children}</div>}

          <div className="grid gap-x-6 gap-y-3.5 mt-5 @4xl:grid-cols-3">
            {must > 0 && <Meter label="Must-haves" value={count(report.matched_skills)} max={must} hue="hue-sky" />}
            {nice > 0 && <Meter label="Nice-to-haves" value={count(report.matched_preferred)} max={nice} hue="hue-lilac" />}
            {breakdown && <Meter label="Similarity" value={breakdown.semantic_score} hue="hue-pink" />}
          </div>
          {breakdown && (
            <p className="mt-4 text-[13px] text-faint">
              {skillShare > 0
                ? `The score is ${skillShare}% skills (${breakdown.keyword_score}) and ${100 - skillShare}% similarity (${breakdown.semantic_score}).`
                : `No known skills were named in the job, so the score is similarity only.`}
            </p>
          )}
        </div>
      </div>
    </Showpiece>
  );
}

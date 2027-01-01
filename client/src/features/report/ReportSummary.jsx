import React from "react";
import Meter from "../../components/charts/Meter";
import { ScoreGauge } from "../../components/Score";
import Card from "../../components/ui/Card";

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
    <Card>
      <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-4 @lg:flex-nowrap @lg:justify-start">
        <ScoreGauge value={report.score} />
        <div className="min-w-0 @max-lg:text-center">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 @max-lg:justify-center">
            <p className="text-[18px] font-semibold tracking-[-0.01em]">{label}</p>
            {badge}
          </div>
          {report.ai_summary && <p className="mt-1 text-muted max-w-[62ch]">{report.ai_summary}</p>}
          {children && <div className="mt-3">{children}</div>}
        </div>
      </div>

      <div className="grid gap-x-8 gap-y-4 mt-5 pt-4 border-t border-line @lg:grid-cols-3">
        {must > 0 && <Meter label="Must-have skills" value={count(report.matched_skills)} max={must} />}
        {nice > 0 && <Meter label="Nice-to-have skills" value={count(report.matched_preferred)} max={nice} />}
        {breakdown && <Meter label="Overall similarity" value={breakdown.semantic_score} />}
      </div>
      {breakdown && (
        <p className="mt-4 text-[13px] text-faint">
          {skillShare > 0
            ? `The score is ${skillShare}% skills (${breakdown.keyword_score}) and ${100 - skillShare}% similarity (${breakdown.semantic_score}).`
            : `No known skills were named in the job, so the score is similarity only.`}
        </p>
      )}
    </Card>
  );
}

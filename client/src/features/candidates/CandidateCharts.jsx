import React from "react";
import ColumnChart from "../../components/charts/ColumnChart";
import Legend from "../../components/charts/Legend";
import SkillBars from "../../components/charts/SkillBars";
import SplitBar from "../../components/charts/SplitBar";
import Card from "../../components/ui/Card";
import { decisionParts } from "../../lib/candidates";
import { SCORE_TIERS } from "../../lib/score";
import { countGaps, countPerDay, scoreSteps } from "../../lib/stats";

const MAX_SKILLS = 6;
const DAYS = 14;

/** The same four charts for one role and for all of them. */
export default function CandidateCharts({ candidates }) {
  const gaps = countGaps(candidates).slice(0, MAX_SKILLS);

  return (
    <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-2">
      <Card title="Decisions" hint="Where everyone stands">
        <SplitBar parts={decisionParts((id) => candidates.filter(({ status }) => status === id).length)} unit="candidate" />
      </Card>
      <Card title="Scores" hint="How many candidates landed in each range">
        <div className="mb-3">
          <Legend items={SCORE_TIERS} />
        </div>
        <ColumnChart label="Candidates by score" columns={scoreSteps(candidates)} unit="candidate" />
      </Card>
      {gaps.length > 0 && (
        <Card title="Hardest skills to find" hint="Must-haves missing most often, out of everyone scored for them">
          <SkillBars rows={gaps} foundLabel="Has it" missingLabel="Missing" />
        </Card>
      )}
      <Card title="Resumes added" hint={`Per day, last ${DAYS} days`}>
        <ColumnChart label="Resumes added per day" columns={countPerDay(candidates, DAYS)} unit="resume" every={2} />
      </Card>
    </div>
  );
}

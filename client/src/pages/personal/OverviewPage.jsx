import React from "react";
import { Link } from "react-router-dom";
import { Gauge } from "lucide-react";
import { Page, PageHeader, PageStatus } from "../../components/Page";
import SkillBars from "../../components/charts/SkillBars";
import SplitBar from "../../components/charts/SplitBar";
import TrendChart from "../../components/charts/TrendChart";
import { ButtonLink } from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Stats from "../../components/ui/Stat";
import ScoreForm from "../../features/jobs/ScoreForm";
import ScoresTable from "../../features/jobs/ScoresTable";
import useLoad from "../../hooks/useLoad";
import { formatDate, plural } from "../../lib/format";
import { JOB_SORTS } from "../../lib/jobs";
import { firstName } from "../../lib/session";
import { average, countGaps, countSkills, countTiers } from "../../lib/stats";
import { getAllJobs, getAllResumes } from "../../services/api";

const RECENT = 5;
const MAX_POINTS = 20;
const MAX_SKILLS = 8;

const load = async () => {
  const [resumes, jobs] = await Promise.all([getAllResumes(), getAllJobs()]);
  return { resumes, jobs };
};

/** Home for a job seeker: how their resumes do, and what would help most. */
export default function OverviewPage() {
  const { data, failed, retry } = useLoad(load);
  if (!data) return <PageStatus title="Overview" failed={failed} what="your scores" onRetry={retry} />;
  return data.jobs.length > 0 ? <Overview {...data} /> : <Start resumes={data.resumes} />;
}

/** Before the first score there is nothing to chart, so the form is the home page. */
function Start({ resumes }) {
  return (
    <Page narrow>
      <PageHeader
        title={`Hi ${firstName() || "there"}, let's score your resume`}
        intro="Add your resume, paste a job you like, and see how well they match, what is missing and what to fix first."
      />
      <ScoreForm resumes={resumes} />
    </Page>
  );
}

function Overview({ jobs, resumes }) {
  const recent = [...jobs].sort(JOB_SORTS.recent.compare);
  const scored = recent.filter(({ score }) => score !== null);
  const best = [...scored].sort(JOB_SORTS.score.compare)[0];
  const gap = countGaps(scored)[0];
  const skills = countSkills(scored).slice(0, MAX_SKILLS);

  return (
    <Page>
      <PageHeader
        title="Overview"
        intro={`${plural(scored.length, "job")} scored with ${plural(resumes.length, "resume")}.`}
        actions={
          <ButtonLink to="/score" variant="primary">
            <Gauge className="size-4" />
            Score a resume
          </ButtonLink>
        }
      />
      <div className="space-y-4">
        <Stats
          items={[
            { label: "Average score", value: average(scored.map(({ score }) => score)), note: `across ${plural(scored.length, "job")}` },
            { label: "Best score", value: best?.score, note: best?.title, to: best && `/scores/${best.id}` },
            { label: "Strong matches", value: scored.filter(({ score }) => score >= 80).length, note: "scored 80 or more" },
            { label: "Missing most", value: gap?.skill ?? "Nothing", note: gap ? `in ${plural(gap.missing, "job")}` : "every must-have is covered" },
          ]}
        />

        {scored.length > 1 && (
          <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
            <Card title="Your scores over time" hint="Every dot is a job. Click one to open its report.">
              <TrendChart
                points={scored
                  .slice(0, MAX_POINTS)
                  .reverse()
                  .map((job) => ({
                    id: job.id,
                    to: `/scores/${job.id}`,
                    value: job.score,
                    label: job.title,
                    note: `${job.resume_name}, ${formatDate(job.created_at)}`,
                  }))}
              />
            </Card>
            <Card title="How well you match">
              <SplitBar parts={countTiers(scored, "yourLabel")} unit="job" />
            </Card>
          </div>
        )}
        {skills.length > 0 && (
          <Card title="Skills your jobs ask for" hint="How many of your jobs want each must-have, and how often your resume shows it">
            <SkillBars rows={skills} foundLabel="On your resume" missingLabel="Missing" />
          </Card>
        )}

        <Card
          flush
          title="Latest scores"
          aside={
            jobs.length > RECENT && (
              <Link to="/scores" className="link text-[13px]">
                See all {jobs.length}
              </Link>
            )
          }
        >
          <ScoresTable jobs={recent.slice(0, RECENT)} />
        </Card>
      </div>
    </Page>
  );
}

import React from "react";
import { Link } from "react-router-dom";
import { Gauge } from "lucide-react";
import { Page, PageHeader, PageStatus } from "../../components/Page";
import SplitBar from "../../components/charts/SplitBar";
import TrendChart from "../../components/charts/TrendChart";
import { Badges } from "../../components/ui/Badge";
import { ButtonLink } from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import { ScoreGauge } from "../../components/Score";
import Showpiece from "../../components/Showpiece";
import ScoreForm from "../../features/jobs/ScoreForm";
import SkillGrid from "../../features/jobs/SkillGrid";
import ScoresTable from "../../features/jobs/ScoresTable";
import useLoad from "../../hooks/useLoad";
import { cn } from "../../lib/cn";
import { formatDate, plural } from "../../lib/format";
import { JOB_SORTS } from "../../lib/jobs";
import { firstName } from "../../lib/session";
import { average, countGaps, countSkills, countTiers } from "../../lib/stats";
import { getAllJobs, getAllResumes } from "../../services/api";

const RECENT = 5;
const MAX_POINTS = 20;
const MAX_SKILLS = 8;
const MAX_GAPS = 6;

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
  const strong = scored.filter(({ score }) => score >= 80).length;
  const gaps = countGaps(scored);
  const gap = gaps[0];
  const mean = average(scored.map(({ score }) => score));
  const skills = countSkills(scored).slice(0, MAX_SKILLS);
  const points = scored
    .slice(0, MAX_POINTS)
    .reverse()
    .map((job) => ({
      id: job.id,
      to: `/scores/${job.id}`,
      value: job.score,
      label: job.title,
      note: `${job.resume_name}, ${formatDate(job.created_at)}`,
    }));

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
        {scored.length > 0 && (
          <Showpiece
            stats={[
              { label: "Best score", value: best.score, note: best.title, to: `/scores/${best.id}` },
              { label: "Strong matches", value: strong, note: `of ${plural(scored.length, "job")}, scored 80 or more`, to: "/scores" },
              { label: "Latest score", value: scored[0].score, note: scored[0].title, to: `/scores/${scored[0].id}` },
              { label: "Missing most", value: gap?.skill ?? "Nothing", note: gap ? `in ${plural(gap.missing, "job")}` : "every must-have is covered" },
            ]}
          >
            <div className={cn("grid gap-x-10 gap-y-7", points.length > 1 && "@4xl:grid-cols-[14rem_minmax(0,1fr)]")}>
              <div className="flex flex-col items-center text-center">
                <ScoreGauge value={mean} />
                <h2 className="text-[17px] font-semibold">Your average score</h2>
                <p className="mt-0.5 text-[13px] text-muted max-w-[34ch]">
                  {gap ? `${gap.skill} would help most. ${plural(gap.missing, "job")} asked for it and your resume did not show it.` : "Your resume shows every must-have your jobs asked for."}
                </p>
              </div>
              {points.length > 1 && (
                <div className="min-w-0">
                  <h2 className="text-[17px] font-semibold">Your scores over time</h2>
                  <p className="mb-3 text-[13px] text-faint">Every dot is a job. Click one to open its report.</p>
                  <TrendChart points={points} />
                </div>
              )}
            </div>
          </Showpiece>
        )}

        {scored.length > 1 && skills.length > 0 && (
          <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
            <Card title="Skills your jobs ask for" hint="Each column is a job, newest first">
              <SkillGrid rows={skills} jobs={scored} />
            </Card>
            <Card title="How well you match">
              <SplitBar parts={countTiers(scored, "yourLabel")} unit="job" />
              {gaps.length > 0 && (
                <div className="mt-4 pt-4 border-t border-line">
                  <h3 className="mb-2.5 font-medium">Missing most often</h3>
                  <Badges items={gaps.slice(0, MAX_GAPS).map(({ skill }) => skill)} tone="tone-gap" />
                </div>
              )}
            </Card>
          </div>
        )}

        <Card
          flush
          title="Latest scores"
          aside={
            jobs.length > RECENT && (
              <Link to="/scores" className="link text-[13px] py-3 -my-3">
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

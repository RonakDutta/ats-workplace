import React, { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { RefreshCw } from "lucide-react";
import { Page, PageHeader } from "../components/Sheet";
import Card from "../components/Card";
import ScoreRing from "../components/ScoreRing";
import Button from "../components/ui/Button";
import { LoadError } from "../components/ui/EmptyState";
import { SkeletonRows } from "../components/ui/Skeleton";
import CheckForm from "../features/jobs/CheckForm";
import ResumeCard from "../features/jobs/ResumeCard";
import ResumeDrop from "../features/jobs/ResumeDrop";
import useLoad from "../hooks/useLoad";
import { skillCoverage } from "../lib/candidates";
import { cn } from "../lib/cn";
import { plural } from "../lib/format";
import { countGaps } from "../lib/jobs";
import { tierFor } from "../lib/score";
import { firstName } from "../lib/session";
import { scoringOptions } from "../lib/settings";
import { errorMessage, getAllJobs, getResume, recheckJob } from "../services/api";

const load = async () => {
  const [resume, jobs] = await Promise.all([getResume(), getAllJobs()]);
  return { resume, jobs };
};

/** Home for a job seeker: their resume, and how well it fits each job they saved. */
export default function MyJobsPage() {
  const { data, failed, setData, retry } = useLoad(load);
  const name = firstName() || "there";

  if (!data) {
    return (
      <Page>
        <PageHeader title={`Hi ${name}`} pageTitle="My jobs" />
        <Card>{failed ? <LoadError what="your jobs" onRetry={retry} /> : <SkeletonRows />}</Card>
      </Page>
    );
  }

  const { resume, jobs } = data;
  const reload = async () => {
    const fresh = await load();
    setData(() => fresh);
  };

  if (!resume) {
    return (
      <Page>
        <PageHeader
          title={`Hi ${name}, let's check your resume`}
          pageTitle="My jobs"
          intro="Add it once. Then paste any job to see your match, what is missing and what to fix first."
        />
        <ResumeDrop onSaved={reload} />
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader title={headline(name, jobs)} pageTitle="My jobs" intro={introFor(jobs)} />
      <div className="grid grid-cols-1 gap-5 items-start lg:grid-cols-[minmax(0,1fr)_21rem]">
        {jobs.length === 0 ? (
          <Card title="Check your first job">
            <CheckForm />
          </Card>
        ) : (
          <JobList jobs={jobs} onChecked={reload} />
        )}
        <div className="space-y-5">
          <ResumeCard resume={resume} onSaved={reload} onDeleted={reload} />
          {jobs.length > 1 && <Gaps jobs={jobs} />}
        </div>
      </div>
    </Page>
  );
}

function headline(name, [best]) {
  if (!best) return `Hi ${name}, your resume is ready`;
  if (tierFor(best.score).id === "strong") return `${best.title} looks like a great fit`;
  return `Hi ${name}, here is where you stand`;
}

function introFor(jobs) {
  if (jobs.length === 0) return "Paste a job you like and see how well you match.";
  return `You have checked your resume against ${plural(jobs.length, "job")}. Best matches come first.`;
}

function JobList({ jobs, onChecked }) {
  const [checking, setChecking] = useState(false);
  const outdated = jobs.filter((job) => job.is_outdated);

  const recheckAll = async () => {
    setChecking(true);
    try {
      for (const job of outdated) await recheckJob(job.id, scoringOptions());
      toast.success(`${plural(outdated.length, "job")} checked again`);
    } catch (error) {
      toast.error(errorMessage(error));
    }
    await onChecked().catch(() => {});
    setChecking(false);
  };

  return (
    <div className="space-y-5">
      {outdated.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-7 py-4 rounded-3xl bg-accent-soft">
          <p className="font-medium">
            You have a newer resume. {plural(outdated.length, "score is", "scores are")} from the old one.
          </p>
          <Button onClick={recheckAll} loading={checking}>
            <RefreshCw className="size-4" />
            {checking ? "Checking" : "Check again"}
          </Button>
        </div>
      )}
      <Card title="Your jobs" className="pb-3 sm:pb-4">
        <ul className="-mx-3 space-y-1">
          {jobs.map((job) => (
            <JobItem key={job.id} job={job} />
          ))}
        </ul>
      </Card>
    </div>
  );
}

function JobItem({ job }) {
  const tier = tierFor(job.score);
  const coverage = skillCoverage(job);
  const next = job.tips?.[0]?.title;
  return (
    <li className="relative flex items-center gap-4 sm:gap-5 p-3 rounded-2xl transition-colors duration-150 hover:bg-hover">
      <ScoreRing score={job.score} />
      <div className="flex-1 min-w-0">
        <Link to={`/job/${job.id}`} className="text-[17px] font-semibold break-words after:absolute after:inset-0">
          {job.title}
        </Link>
        <p className="text-[15px] text-muted">
          <span className={cn("font-medium", tier.color)}>{tier.yourLabel}</span>
          {coverage && ` · ${coverage} skills`}
        </p>
        {next && <p className="text-[15px] text-faint truncate">Next step: {next}</p>}
      </div>
    </li>
  );
}

/** Skills that would help with more than one saved job. */
function Gaps({ jobs }) {
  const gaps = countGaps(jobs).slice(0, 4);
  if (gaps.length === 0) return null;
  return (
    <Card title="Worth learning next" hint="Asked for by your jobs, not on your resume">
      <ul className="space-y-3">
        {gaps.map(({ skill, count }) => (
          <li key={skill} className="flex justify-between gap-4">
            <span className="font-medium">{skill}</span>
            <span className="text-faint tabular-nums">{plural(count, "job")}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

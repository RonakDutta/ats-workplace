import React, { useState } from "react";
import { Plus } from "lucide-react";
import Card, { Section } from "../components/Card";
import Notice from "../components/Notice";
import { Page, PageHeader } from "../components/Page";
import PageStatus from "../components/PageStatus";
import Button, { ButtonLink } from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import { SearchInput, Select } from "../components/ui/Field";
import FilterChips from "../components/ui/FilterChips";
import ProgressBar from "../components/ui/ProgressBar";
import ViewToggle from "../components/ui/ViewToggle";
import CheckForm from "../features/jobs/CheckForm";
import JobBoard from "../features/jobs/JobBoard";
import JobTable from "../features/jobs/JobTable";
import useJobActions from "../features/jobs/useJobActions";
import AddResumes from "../features/resumes/AddResumes";
import useJobChecks from "../hooks/useJobChecks";
import useLoad from "../hooks/useLoad";
import useStored from "../hooks/useStored";
import { REFRESH, announce } from "../lib/events";
import { plural } from "../lib/format";
import { JOB_SORTS, STAGES, countByStage, countGaps, pendingChecks } from "../lib/jobs";
import { firstName } from "../lib/session";
import { getAllJobs, getAllResumes } from "../services/api";

const load = async () => {
  const [resumes, jobs] = await Promise.all([getAllResumes(), getAllJobs()]);
  return { resumes, jobs };
};

/** Home for a job seeker: every job they saved, how well they fit, and how far they got. */
export default function MyJobsPage() {
  const { data, failed, setData, retry } = useLoad(load);
  const name = firstName() || "there";

  if (!data) {
    return (
      <Page>
        <PageHeader title="My jobs" />
        <PageStatus failed={failed} what="your jobs" onRetry={retry} />
      </Page>
    );
  }

  const { resumes, jobs } = data;
  if (jobs.length > 0) {
    return <Tracker jobs={jobs} hasResume={resumes.length > 0} setJobs={(update) => setData((current) => ({ ...current, jobs: update(current.jobs) }))} />;
  }
  return (
    <Page>
      <PageHeader
        title={resumes.length > 0 ? `Your resume is ready, ${name}` : `Hi ${name}, let's check your resume`}
        pageTitle="My jobs"
        intro={
          resumes.length > 0
            ? "Paste a job you like and see how well you match."
            : "Add it once. Then paste any job to see your match, what is missing and what to fix first."
        }
      />
      {resumes.length > 0 ? (
        <div className="max-w-3xl">
          <CheckForm resumes={resumes} />
        </div>
      ) : (
        <AddResumes onAdded={() => announce(REFRESH)} large title="Drop your resume here" />
      )}
    </Page>
  );
}

function Tracker({ jobs, hasResume, setJobs }) {
  const { save } = useJobActions();
  const [view, setView] = useStored("ats_job_view", "list");
  const [stage, setStage] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("score");

  const replace = (changed) => setJobs((list) => list.map((job) => (job.id === changed.id ? changed : job)));
  const { progress, run } = useJobChecks(replace);
  const checks = pendingChecks(jobs);

  const changeStage = (job, next) => {
    setJobs((list) => list.map((item) => (item.id === job.id ? { ...item, stage: next } : item)));
    save(job, { stage: next });
  };

  const term = query.trim().toLowerCase();
  const visible = jobs
    .filter((job) => (view === "board" || stage === "all" || job.stage === stage) && job.title.toLowerCase().includes(term))
    .sort(JOB_SORTS[sort].compare);

  return (
    <Page>
      <PageHeader
        title="My jobs"
        intro={`${plural(jobs.length, "job")} checked against every resume you have.`}
        actions={
          <ButtonLink to="/check" variant="primary" className="lg:group-data-[sidebar=open]/app:hidden">
            <Plus className="size-4" />
            Check a job
          </ButtonLink>
        }
      />

      {!hasResume && (
        <Notice action={<ButtonLink to="/resumes" size="sm">Add a resume</ButtonLink>}>
          You have no resume right now, so these jobs cannot be scored.
        </Notice>
      )}
      {progress && (
        <Card className="mb-6">
          <ProgressBar {...progress} />
        </Card>
      )}
      {checks.length > 0 && !progress && (
        <Notice
          action={
            <Button size="sm" onClick={() => run(checks)}>
              Check now
            </Button>
          }
        >
          {plural(checks.length, "score is", "scores are")} missing or out of date.
        </Notice>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 mb-4">
        {view === "list" && (
          <FilterChips
            label="Filter by stage"
            options={[{ id: "all", label: "All" }, ...STAGES]}
            counts={countByStage(jobs)}
            value={stage}
            onChange={setStage}
          />
        )}
        <div className="flex flex-wrap items-center gap-2 w-full @3xl:w-auto @3xl:ml-auto">
          <SearchInput label="Find a job" value={query} onChange={(event) => setQuery(event.target.value)} className="w-full sm:w-44" />
          <Select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort by" className="flex-1 min-w-32 sm:flex-none">
            {Object.entries(JOB_SORTS).map(([id, { label }]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </Select>
          <ViewToggle value={view} onChange={setView} />
        </div>
      </div>

      {view === "board" ? (
        <JobBoard jobs={visible} onStage={changeStage} />
      ) : visible.length > 0 ? (
        <JobTable jobs={visible} onStage={changeStage} />
      ) : (
        <EmptyState title="No job matches" description="Try another stage or a different search." />
      )}

      {jobs.length > 1 && <Gaps jobs={jobs} />}
    </Page>
  );
}

/** Skills that would help with more than one saved job. */
function Gaps({ jobs }) {
  const gaps = countGaps(jobs).slice(0, 8);
  if (gaps.length === 0) return null;
  return (
    <Section title="Worth learning next" hint="Must-haves your jobs ask for that your best resume does not show" className="mt-12">
      <ul className="flex flex-wrap gap-2">
        {gaps.map(({ skill, count }) => (
          <li key={skill} className="tone-pink swipe px-2 py-0.5 font-medium">
            {skill}
            {count > 1 && <span className="ml-1.5 text-[14px] font-normal">in {count} jobs</span>}
          </li>
        ))}
      </ul>
    </Section>
  );
}

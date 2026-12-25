import React from "react";
import { useParams } from "react-router-dom";
import { ArrowDown, ArrowUp, FileUp, Printer, Trash2 } from "lucide-react";
import Card, { Section } from "../components/Card";
import { Columns, EditableTitle, Page, PageHeader } from "../components/Page";
import PageStatus from "../components/PageStatus";
import { ScoreSummary } from "../components/Score";
import Button, { ButtonLink } from "../components/ui/Button";
import { ChoiceGroup, ChoiceLabel } from "../components/ui/ChoicePicker";
import EmptyState from "../components/ui/EmptyState";
import Evidence from "../features/candidates/Evidence";
import ScoreBreakdown from "../features/candidates/ScoreBreakdown";
import SkillGroup from "../features/candidates/SkillGroup";
import ResumeScores from "../features/jobs/ResumeScores";
import useJobActions from "../features/jobs/useJobActions";
import useResumeActions from "../features/resumes/useResumeActions";
import JobDescription from "../features/role/JobDescription";
import useJobChecks from "../hooks/useJobChecks";
import useLoad from "../hooks/useLoad";
import { askedSkills, skillMarks } from "../lib/candidates";
import { cn } from "../lib/cn";
import { STAGES, pendingChecks } from "../lib/jobs";
import { tierFor } from "../lib/score";
import { getJobById, updateJob } from "../services/api";

/** A job seeker's report: which resume fits this job best and what to do about the gaps. */
export default function JobPage() {
  const { jobId } = useParams();
  const { data: job, failed, setData, retry } = useLoad(getJobById, jobId);

  if (!job) {
    return (
      <Page>
        <PageHeader title="Job" />
        <PageStatus failed={failed} what="this job" onRetry={retry} />
      </Page>
    );
  }
  return <Report key={jobId} job={job} onChange={(changed) => setData((current) => ({ ...current, ...changed }))} setJob={(next) => setData(() => next)} />;
}

function Report({ job, onChange, setJob }) {
  const { save, remove } = useJobActions();
  const { progress, run } = useJobChecks(setJob);

  const change = (changes) => {
    onChange(changes);
    save(job, changes);
  };

  const pickResume = async (resumeId) => setJob(await updateJob(job.id, { resume_id: resumeId }));

  const saveDescription = async (changes) => {
    const updated = await updateJob(job.id, changes);
    setJob(updated);
    // A new description makes every score out of date, so check again right away.
    run(pendingChecks([updated]));
  };

  return (
    <Page>
      <PageHeader
        back={{ to: "/", label: "My jobs" }}
        title={<EditableTitle value={job.title} label="Rename job" onSave={(title) => change({ title })} />}
        pageTitle={job.title}
        intro={
          <>
            <div className="mt-3 print:hidden">
              <ChoiceGroup label="Stage" options={STAGES} value={job.stage} onChange={(stage) => change({ stage })} />
            </div>
            <span className="hidden print:block">
              <ChoiceLabel options={STAGES} value={job.stage} />
            </span>
          </>
        }
        actions={
          <>
            <Button onClick={() => window.print()} disabled={job.score === null}>
              <Printer className="size-4" />
              Print
            </Button>
            <Button variant="danger" onClick={() => remove(job)}>
              <Trash2 className="size-4" />
              Delete
            </Button>
          </>
        }
      />

      <Columns
        side={
          <>
            {job.scores.length > 0 && (
              <ResumeScores job={job} progress={progress} onUse={pickResume} onCheck={() => run(pendingChecks([job]))} />
            )}
            <Card className="print:hidden">
              <JobDescription
                role={job}
                nameLabel="Job title and company"
                marks={skillMarks(job)}
                onSave={saveDescription}
                disabled={progress !== null}
              />
            </Card>
          </>
        }
      >
        {job.score === null ? <NotScored job={job} /> : <Result job={job} busy={progress !== null} run={run} />}
      </Columns>
    </Page>
  );
}

function NotScored({ job }) {
  return job.scores.length > 0 ? (
    <EmptyState title="Not checked yet" description="Check your resumes to see how well they fit and what to fix." />
  ) : (
    <EmptyState
      title="Add a resume to get a score"
      description="This job is saved. It needs a resume to compare it with."
      action={
        <ButtonLink to="/resumes" variant="primary">
          Add a resume
        </ButtonLink>
      }
    />
  );
}

function Result({ job, busy, run }) {
  const { replace, replacing } = useResumeActions();
  const { found, missing } = askedSkills(job);

  const tryNewVersion = async () => {
    if (await replace(job.resume_id)) {
      run([{ jobId: job.id, jobTitle: job.title, resumeId: job.resume_id, resumeName: job.resume_name }]);
    }
  };

  return (
    <>
      <ScoreSummary
        score={job.score}
        label={tierFor(job.score).yourLabel}
        badge={<Change from={job.previous_score} to={job.score} />}
        summary={job.ai_summary}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="text-[14.5px] text-muted">
            Using <span className="font-semibold text-ink">{job.resume_name}</span>
          </p>
          <Button size="sm" onClick={tryNewVersion} loading={busy || replacing} className="print:hidden">
            <FileUp className="size-4" />
            {replacing ? "Reading it" : busy ? "Checking" : "Try an improved version"}
          </Button>
        </div>
      </ScoreSummary>

      {job.tips?.length > 0 && (
        <Section title="What to do next" hint="Only add what is true for you">
          <ol className="border-t border-line">
            {job.tips.map((tip, index) => (
              <li key={tip.title} className="flex gap-4 py-3 border-b border-line">
                <span className="tone-yellow swipe flex items-center justify-center w-8 h-7 shrink-0 font-display font-bold">
                  {index + 1}
                </span>
                <div>
                  <p className="font-semibold">{tip.title}</p>
                  <p className="text-muted">{tip.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {missing.length > 0 && (
        <Section title="Not on this resume">
          <SkillGroup label="Must have" skills={job.missing_skills} tone="tone-pink" />
          <SkillGroup label="Nice to have" skills={job.missing_preferred} tone="tone-pink" />
        </Section>
      )}

      <Section title="Found on this resume" hint="The line that proves each skill">
        <Evidence skills={found} evidence={job.evidence} />
      </Section>

      <Section title="How the score adds up">
        <ScoreBreakdown breakdown={job.breakdown} />
      </Section>
    </>
  );
}

function Change({ from, to }) {
  if (from == null || from === to) return null;
  const better = to > from;
  const Icon = better ? ArrowUp : ArrowDown;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-tone-ink text-[14.5px] font-semibold",
        better ? "tone-green" : "tone-pink",
      )}
    >
      <Icon className="size-4" />
      {Math.abs(to - from)} {better ? "better" : "lower"} than before
    </span>
  );
}

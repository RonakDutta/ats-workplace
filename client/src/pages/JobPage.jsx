import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowDown, ArrowUp, FileUp, Printer, RefreshCw, Trash2 } from "lucide-react";
import { Page, PageHeader } from "../components/Sheet";
import Card, { Chip, Chips } from "../components/Card";
import ScoreRing from "../components/ScoreRing";
import Button from "../components/ui/Button";
import { LoadError } from "../components/ui/EmptyState";
import { SkeletonRows } from "../components/ui/Skeleton";
import { useConfirm } from "../components/ui/confirm-context";
import Evidence from "../features/candidates/Evidence";
import ScoreBreakdown from "../features/candidates/ScoreBreakdown";
import JobDescription from "../features/role/JobDescription";
import useLoad from "../hooks/useLoad";
import useResumeUpload from "../hooks/useResumeUpload";
import { cn } from "../lib/cn";
import { tierFor } from "../lib/score";
import { scoringOptions } from "../lib/settings";
import { deleteJob, errorMessage, getJobById, recheckJob, updateJob } from "../services/api";

/** A job seeker's report: how they match one job and what to do about it. */
export default function JobPage() {
  const { jobId } = useParams();
  const { data: job, failed, setData, retry } = useLoad(getJobById, jobId);

  if (!job) {
    return (
      <Page>
        <Card>{failed ? <LoadError what="this job" onRetry={retry} /> : <SkeletonRows rows={6} />}</Card>
      </Page>
    );
  }
  return <Report job={job} onChange={(updated) => setData(() => updated)} />;
}

function Report({ job, onChange }) {
  const navigate = useNavigate();
  const confirm = useConfirm();

  const matched = [...job.matched_skills, ...job.matched_preferred];
  const gaps = job.missing_skills.length + job.missing_preferred.length;

  const handleDelete = async () => {
    const ok = await confirm({
      title: `Delete ${job.title}?`,
      description: "The report is deleted for good. Your resume stays.",
      confirmLabel: "Delete job",
      destructive: true,
    });
    if (!ok) return;
    try {
      await deleteJob(job.id);
      navigate("/");
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <Page>
      <PageHeader
        back={{ to: "/", label: "My jobs" }}
        title={job.title}
        actions={
          <>
            <Button onClick={() => window.print()}>
              <Printer className="size-4" />
              Print
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              <Trash2 className="size-4" />
              Delete
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-5 items-start lg:grid-cols-[minmax(0,1fr)_23rem] print:block">
        <div className="space-y-5 min-w-0">
          <Result job={job} onChange={onChange} />

          {job.tips?.length > 0 && (
            <Card title="What to do next" hint="Only add what is true for you">
              <ol className="space-y-5">
                {job.tips.map((tip, index) => (
                  <li key={tip.title} className="flex gap-4">
                    <span className="flex items-center justify-center size-8 shrink-0 rounded-full bg-accent-soft text-accent text-[15px] font-bold">
                      {index + 1}
                    </span>
                    <div className="pt-0.5">
                      <p className="font-semibold">{tip.title}</p>
                      <p className="mt-0.5 text-muted">{tip.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </Card>
          )}

          <Card title="What your resume shows" hint="The line that proves each skill">
            <Evidence skills={matched} evidence={job.evidence} />
          </Card>

          {gaps > 0 && (
            <Card title="Not on your resume">
              <SkillGroup label="Must have" skills={job.missing_skills} />
              <SkillGroup label="Nice to have" skills={job.missing_preferred} />
            </Card>
          )}

          <Card title="How the score adds up">
            <ScoreBreakdown breakdown={job.breakdown} />
          </Card>
        </div>

        <Card className="lg:sticky lg:top-5 lg:max-h-[calc(100dvh-2.5rem)] lg:overflow-y-auto print:hidden">
          <JobDescription
            role={job}
            nameLabel="Job title and company"
            skills={[...matched, ...job.missing_skills, ...job.missing_preferred]}
            onSave={async (changes) => onChange(await updateJob(job.id, changes, scoringOptions()))}
          />
        </Card>
      </div>
    </Page>
  );
}

/** The score, what it means, and the button to try again with a better resume. */
function Result({ job, onChange }) {
  const [checking, setChecking] = useState(false);
  const tier = tierFor(job.score);

  const recheck = async () => {
    setChecking(true);
    try {
      onChange(await recheckJob(job.id, scoringOptions()));
    } catch (error) {
      toast.error(errorMessage(error));
    }
    setChecking(false);
  };

  const { getRootProps, getInputProps, open, uploading } = useResumeUpload(recheck);
  const busy = checking || uploading;

  return (
    <Card>
      <div {...getRootProps()} className="flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-8">
        <input {...getInputProps()} aria-label="A new version of your resume" />
        <ScoreRing score={job.score} large />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className={cn("text-[24px] font-bold tracking-tight", tier.color)}>{tier.yourLabel}</p>
            <Change from={job.previous_score} to={job.score} />
          </div>
          <p className="mt-1.5 text-[17px] text-muted max-w-[56ch]">{job.ai_summary}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3 print:hidden">
            {job.is_outdated ? (
              <Button variant="primary" onClick={recheck} loading={busy}>
                <RefreshCw className="size-4" />
                {busy ? "Checking" : "Check with my new resume"}
              </Button>
            ) : (
              <Button variant="primary" onClick={open} loading={busy}>
                <FileUp className="size-4" />
                {uploading && !checking ? "Reading your resume" : busy ? "Checking" : "Try an improved resume"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

function Change({ from, to }) {
  if (from == null || from === to) return null;
  const better = to > from;
  const Icon = better ? ArrowUp : ArrowDown;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 h-7 px-2.5 rounded-full text-[14px] font-semibold",
        better ? "bg-accent-soft text-accent" : "bg-sunken text-muted",
      )}
    >
      <Icon className="size-3.5" />
      {Math.abs(to - from)} {better ? "better" : "lower"} than before
    </span>
  );
}

function SkillGroup({ label, skills }) {
  if (skills.length === 0) return null;
  return (
    <div className="not-first:mt-5">
      <p className="mb-2.5 text-[15px] text-faint">{label}</p>
      <Chips>
        {skills.map((skill) => (
          <Chip key={skill} tone="missing">
            {skill}
          </Chip>
        ))}
      </Chips>
    </div>
  );
}

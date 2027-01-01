import React from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowDown, ArrowUp, FileUp, MoreHorizontal, Printer } from "lucide-react";
import Initials from "../../components/Initials";
import Notice from "../../components/Notice";
import { Columns, Page, PageHeader, PageStatus } from "../../components/Page";
import { Working } from "../../components/Progress";
import Badge from "../../components/ui/Badge";
import Button, { ButtonLink } from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import Menu, { MenuItem } from "../../components/ui/Menu";
import JobMenuItems from "../../features/jobs/JobMenuItems";
import ResumeComparison from "../../features/jobs/ResumeComparison";
import JobDescription from "../../features/report/JobDescription";
import ReportSummary from "../../features/report/ReportSummary";
import SkillsTable from "../../features/report/SkillsTable";
import useResumeActions from "../../features/resumes/useResumeActions";
import useLoad from "../../hooks/useLoad";
import useScoreJob from "../../hooks/useScoreJob";
import { skillMarks } from "../../lib/candidates";
import { companyOf } from "../../lib/jobs";
import { tierFor } from "../../lib/score";
import { errorMessage, getJobById, updateJob } from "../../services/api";

/** One resume against one job: the score, what to fix, and the proof. */
export default function ReportPage() {
  const { jobId } = useParams();
  const { data: job, failed, setData, retry } = useLoad(getJobById, jobId);
  if (!job) return <PageStatus title="Report" failed={failed} what="this report" onRetry={retry} />;
  return <Report key={jobId} job={job} setJob={(next) => setData(() => next)} />;
}

function Report({ job, setJob }) {
  const { scoringId, score } = useScoreJob();
  const { replace, replacing } = useResumeActions();
  const busy = scoringId !== null || replacing;
  const scored = job.score !== null;
  const outdated = scored && job.scores.find(({ resume_id }) => resume_id === job.resume_id)?.needs_check;

  const scoreWith = async (resumeId) => {
    const next = await score(job.id, resumeId);
    if (next) setJob(next);
  };

  const showResume = async (resumeId) => {
    try {
      setJob(await updateJob(job.id, { resume_id: resumeId }));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const uploadImproved = async () => {
    if (await replace(job.resume_id)) await scoreWith(job.resume_id);
  };

  const saveDescription = async (changes) => {
    const updated = await updateJob(job.id, changes);
    setJob(updated);
    // Not awaited, so the form closes now. The page shows that it is scoring.
    if (scored && updated.scores.some(({ resume_id, needs_check }) => resume_id === job.resume_id && needs_check)) scoreWith(job.resume_id);
  };

  return (
    <Page>
      <PageHeader
        crumbs={[{ to: "/scores", label: "My scores" }]}
        mark={<Initials name={companyOf(job.title)} large />}
        title={job.title}
        intro={scored && `Scored with ${job.resume_name}`}
        actions={
          <>
            {scored && (
              <Button variant="primary" onClick={uploadImproved} loading={busy}>
                <FileUp className="size-4" />
                Upload improved resume
              </Button>
            )}
            <Menu
              width={176}
              trigger={(props) => (
                <Button {...props} aria-label="More actions" className="px-2.5">
                  <MoreHorizontal className="size-4.5" />
                </Button>
              )}
            >
              {scored && (
                <MenuItem icon={Printer} onClick={() => setTimeout(() => window.print())}>
                  Print
                </MenuItem>
              )}
              <JobMenuItems job={job} />
            </Menu>
          </>
        }
      />

      {busy && (
        <div className="mb-4">
          <Card>
            <Working>{replacing ? "Reading the new version." : "Scoring. This can take up to a minute if the server was asleep."}</Working>
          </Card>
        </div>
      )}
      {outdated && !busy && (
        <Notice
          action={
            <Button size="sm" onClick={() => scoreWith(job.resume_id)}>
              Score again
            </Button>
          }
        >
          Your resume or the job post changed after this score was made.
        </Notice>
      )}

      <Columns
        side={
          <>
            {job.scores.length > (scored ? 1 : 0) && <ResumeComparison job={job} scoringId={scoringId} onShow={showResume} onScore={scoreWith} />}
            <JobDescription brief role={job} nameLabel="Job title and company" marks={skillMarks(job)} onSave={saveDescription} disabled={busy} />
          </>
        }
      >
        {scored ? (
          <>
            <ReportSummary report={job} label={tierFor(job.score).yourLabel} badge={<Change from={job.previous_score} to={job.score} />} />
            {job.tips?.length > 0 && <Tips tips={job.tips} />}
            <SkillsTable key={job.resume_id} report={job} />
          </>
        ) : (
          <NotScored job={job} />
        )}
      </Columns>
    </Page>
  );
}

function NotScored({ job }) {
  return (
    <Card>
      {job.scores.length > 0 ? (
        <EmptyState title="Not scored yet" description="This job is saved. Pick a resume to score it with." />
      ) : (
        <EmptyState
          title="No resume to score"
          description="This job is saved. Add a resume to see how well it matches."
          action={
            <ButtonLink to="/resumes" variant="primary">
              Add a resume
            </ButtonLink>
          }
        />
      )}
    </Card>
  );
}

function Tips({ tips }) {
  return (
    <Card flush title="Fix these first" hint="Most useful at the top. Only add what is true for you.">
      <ol className="divide-y divide-line">
        {tips.map(({ title, detail }, index) => (
          <li key={title} className="flex gap-3 px-5 py-3">
            <span className="flex items-center justify-center size-7 shrink-0 rounded-md bg-accent-soft text-accent text-[13px] font-semibold">{index + 1}</span>
            <div className="min-w-0">
              <p className="font-medium">{title}</p>
              <p className="text-muted max-w-[72ch]">{detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}

function Change({ from, to }) {
  if (from == null || from === to) return null;
  const better = to > from;
  const Icon = better ? ArrowUp : ArrowDown;
  return (
    <Badge tone={better ? "tone-good" : "tone-bad"}>
      <Icon className="size-3.5" />
      {Math.abs(to - from)} {better ? "better" : "lower"} than before
    </Badge>
  );
}

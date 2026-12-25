import React from "react";
import Card from "../components/Card";
import Notice from "../components/Notice";
import { Page, PageHeader } from "../components/Page";
import PageStatus from "../components/PageStatus";
import Button from "../components/ui/Button";
import ProgressBar from "../components/ui/ProgressBar";
import AddResumes from "../features/resumes/AddResumes";
import ResumeCard from "../features/resumes/ResumeCard";
import ResumePanel from "../features/resumes/ResumePanel";
import useJobChecks from "../hooks/useJobChecks";
import useLoad from "../hooks/useLoad";
import useOpenItem from "../hooks/useOpenItem";
import { REFRESH, announce } from "../lib/events";
import { plural } from "../lib/format";
import { pendingChecks } from "../lib/jobs";
import { getAllJobs, getAllResumes } from "../services/api";

const load = async () => {
  const [resumes, jobs] = await Promise.all([getAllResumes(), getAllJobs()]);
  return { resumes, jobs };
};

const refresh = () => announce(REFRESH);

/** Every resume of a job seeker, each for its own kind of job. */
export default function ResumesPage() {
  const { data, failed, retry } = useLoad(load);
  const { openId, open, close } = useOpenItem("open");
  const { progress, run } = useJobChecks();

  if (!data) {
    return (
      <Page>
        <PageHeader title="My resumes" />
        <PageStatus failed={failed} what="your resumes" onRetry={retry} />
      </Page>
    );
  }

  const { resumes, jobs } = data;
  const checks = pendingChecks(jobs);
  const opened = resumes.find(({ id }) => id === openId);
  const bestFor = (resume) => jobs.filter(({ scores }) => scores[0]?.score != null && scores[0].resume_id === resume.id).length;

  return (
    <Page panel={opened && <ResumePanel key={opened.id} resume={opened} onClose={close} />}>
      <PageHeader
        title="My resumes"
        intro="Keep one for each kind of job. Every job you check is scored against all of them, so you know which to send."
      />

      {progress && (
        <Card className="mb-6">
          <ProgressBar {...progress} />
        </Card>
      )}
      {checks.length > 0 && !progress && (
        <Notice
          action={
            <Button size="sm" onClick={() => run(checks).then(refresh)}>
              Check now
            </Button>
          }
        >
          {plural(checks.length, "score is", "scores are")} missing or out of date for the jobs you saved.
        </Notice>
      )}

      {resumes.length === 0 ? (
        <AddResumes onAdded={refresh} large title="Drop your first resume here" />
      ) : (
        <div className="grid gap-4 @xl:grid-cols-2 @4xl:grid-cols-3">
          {resumes.map((resume) => (
            <ResumeCard key={resume.id} resume={resume} bestFor={bestFor(resume)} onOpen={() => open(resume.id)} />
          ))}
          <AddResumes onAdded={refresh} title="Add another resume" />
        </div>
      )}
    </Page>
  );
}

import React from "react";
import { Page, PageHeader } from "../components/Sheet";
import Card from "../components/Card";
import { LoadError } from "../components/ui/EmptyState";
import { SkeletonRows } from "../components/ui/Skeleton";
import CheckForm from "../features/jobs/CheckForm";
import ResumeCard from "../features/jobs/ResumeCard";
import ResumeDrop from "../features/jobs/ResumeDrop";
import useLoad from "../hooks/useLoad";
import { getResume } from "../services/api";

// Wrapped, because "no resume yet" and "still loading" would both be null.
const load = async () => ({ resume: await getResume() });

export default function CheckJobPage() {
  const { data, failed, setData, retry } = useLoad(load);
  const saveResume = (resume) => setData(() => ({ resume }));

  return (
    <Page>
      <PageHeader back={{ to: "/", label: "My jobs" }} title="Check a job" />
      {!data ? (
        <Card>{failed ? <LoadError what="your resume" onRetry={retry} /> : <SkeletonRows />}</Card>
      ) : !data.resume ? (
        <ResumeDrop onSaved={saveResume} />
      ) : (
        <div className="grid grid-cols-1 gap-5 items-start lg:grid-cols-[minmax(0,1fr)_21rem]">
          <Card>
            <CheckForm />
          </Card>
          <ResumeCard resume={data.resume} onSaved={saveResume} onDeleted={() => saveResume(null)} />
        </div>
      )}
    </Page>
  );
}

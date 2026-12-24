import React from "react";
import Card from "../components/Card";
import { Columns, Page, PageHeader } from "../components/Page";
import PageStatus from "../components/PageStatus";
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
        <PageStatus failed={failed} what="your resume" onRetry={retry} />
      ) : !data.resume ? (
        <ResumeDrop onSaved={saveResume} />
      ) : (
        <Columns
          side={<ResumeCard resume={data.resume} onSaved={saveResume} onDeleted={() => saveResume(null)} />}
        >
          <Card>
            <CheckForm />
          </Card>
        </Columns>
      )}
    </Page>
  );
}

import React from "react";
import { useSearchParams } from "react-router-dom";
import { Page, PageHeader, PageStatus } from "../../components/Page";
import ScoreForm from "../../features/jobs/ScoreForm";
import useLoad from "../../hooks/useLoad";
import { getAllResumes } from "../../services/api";

export default function ScorePage() {
  const [params] = useSearchParams();
  const { data: resumes, failed, retry } = useLoad(getAllResumes);
  if (!resumes) return <PageStatus title="Score a resume" failed={failed} what="your resumes" onRetry={retry} />;

  return (
    <Page narrow>
      <PageHeader title="Score a resume" intro="See how well it matches a job, and what to fix before you apply." />
      <ScoreForm resumes={resumes} preferredId={params.get("resume")} />
    </Page>
  );
}

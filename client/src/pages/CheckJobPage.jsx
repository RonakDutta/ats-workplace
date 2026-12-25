import React from "react";
import { Link } from "react-router-dom";
import { FileText } from "lucide-react";
import Card from "../components/Card";
import { Columns, Page, PageHeader } from "../components/Page";
import PageStatus from "../components/PageStatus";
import CheckForm from "../features/jobs/CheckForm";
import AddResumes from "../features/resumes/AddResumes";
import useLoad from "../hooks/useLoad";
import { REFRESH, announce } from "../lib/events";
import { plural } from "../lib/format";
import { getAllResumes } from "../services/api";

export default function CheckJobPage() {
  const { data: resumes, failed, retry } = useLoad(getAllResumes);

  return (
    <Page>
      <PageHeader title="Check a job" intro="See which of your resumes fits best, and what to fix before you apply." />
      {!resumes ? (
        <PageStatus failed={failed} what="your resumes" onRetry={retry} />
      ) : resumes.length === 0 ? (
        <AddResumes onAdded={() => announce(REFRESH)} large title="Add your resume first" />
      ) : (
        <Columns side={<Checked resumes={resumes} />}>
          <CheckForm resumes={resumes} />
        </Columns>
      )}
    </Page>
  );
}

function Checked({ resumes }) {
  return (
    <Card title="Will be checked" hint="The best one is picked for you">
      <ul className="space-y-3">
        {resumes.map(({ id, name, skills }) => (
          <li key={id} className="flex items-center gap-3">
            <FileText className="size-5 shrink-0 text-accent" />
            <span className="min-w-0">
              <span className="block font-semibold truncate">{name}</span>
              <span className="block text-[14px] text-faint">{plural(skills.length, "skill")} found</span>
            </span>
          </li>
        ))}
      </ul>
      <Link to="/resumes" className="link inline-block mt-4">
        Add or change resumes
      </Link>
    </Card>
  );
}

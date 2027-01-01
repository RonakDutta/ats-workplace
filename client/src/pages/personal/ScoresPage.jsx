import React, { useState } from "react";
import { Gauge } from "lucide-react";
import { Page, PageHeader, PageStatus } from "../../components/Page";
import { ButtonLink } from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import { SearchInput, Select } from "../../components/ui/Field";
import ScoresTable from "../../features/jobs/ScoresTable";
import useLoad from "../../hooks/useLoad";
import { JOB_SORTS } from "../../lib/jobs";
import { getAllJobs } from "../../services/api";

/** Every score so far. */
export default function ScoresPage() {
  const { data: jobs, failed, retry } = useLoad(getAllJobs);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recent");
  if (!jobs) return <PageStatus title="My scores" failed={failed} what="your scores" onRetry={retry} />;

  const term = query.trim().toLowerCase();
  const visible = jobs.filter(({ title }) => title.toLowerCase().includes(term)).sort(JOB_SORTS[sort].compare);
  const action = (
    <ButtonLink to="/score" variant="primary">
      <Gauge className="size-4" />
      Score a resume
    </ButtonLink>
  );

  return (
    <Page>
      <PageHeader title="My scores" intro="Every job you scored a resume against." actions={jobs.length > 0 && action} />
      {jobs.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          <SearchInput label="Find a job" value={query} onChange={(event) => setQuery(event.target.value)} className="flex-1 min-w-44 sm:max-w-72" />
          <Select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort by">
            {Object.entries(JOB_SORTS).map(([id, { label }]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </Select>
        </div>
      )}
      <Card flush>
        {jobs.length === 0 ? (
          <EmptyState title="No scores yet" description="Paste a job post and see how well your resume matches it." action={action} />
        ) : visible.length === 0 ? (
          <EmptyState title="No job is called that" description="Try a shorter word." />
        ) : (
          <ScoresTable jobs={visible} />
        )}
      </Card>
    </Page>
  );
}

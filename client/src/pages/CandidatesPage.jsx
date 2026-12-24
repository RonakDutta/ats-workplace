import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import Card from "../components/Card";
import { Page, PageHeader } from "../components/Page";
import PageStatus from "../components/PageStatus";
import EmptyState from "../components/ui/EmptyState";
import { SearchInput, Select } from "../components/ui/Field";
import CandidateList from "../features/candidates/CandidateList";
import useStatusChange from "../features/candidates/useStatusChange";
import useLoad from "../hooks/useLoad";
import { SORTS, STATUSES, filterCandidates } from "../lib/candidates";
import { plural } from "../lib/format";
import { SCORE_TIERS } from "../lib/score";
import { getAllCandidates } from "../services/api";

export default function CandidatesPage() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [tier, setTier] = useState("all");
  const status = params.get("status") ?? "all";

  const { data: candidates, failed, setData, retry } = useLoad(getAllCandidates);
  const changeStatus = useStatusChange((changed) =>
    setData((current) => current.map((item) => (item.id === changed.id ? changed : item))),
  );

  const visible = candidates && filterCandidates(candidates, { query, status, tier }).sort(SORTS.score.compare);

  return (
    <Page>
      <PageHeader title="Candidates" intro="Everyone you have scored, across all roles." />
      {!candidates ? (
        <PageStatus failed={failed} what="your candidates" onRetry={retry} />
      ) : (
        <Card>
          {candidates.length === 0 ? (
            <EmptyState title="No candidates yet" description="Add resumes to a role and they will be listed here." />
          ) : (
            <>
              <div className="flex flex-col sm:flex-row gap-2 mb-6">
                <SearchInput
                  label="Search by name, role or skill"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="flex-1"
                />
                <FilterSelect
                  label="Decision"
                  all="Any decision"
                  value={status}
                  onChange={(value) => setParams(value === "all" ? {} : { status: value }, { replace: true })}
                  options={STATUSES}
                />
                <FilterSelect label="Match" all="Any match" value={tier} onChange={setTier} options={SCORE_TIERS} />
              </div>

              {visible.length > 0 ? (
                <CandidateList candidates={visible} onStatusChange={changeStatus} showRole />
              ) : (
                <EmptyState title="No one matches" description="Try a different search or filter." />
              )}
              <p className="mt-5 text-[15px] text-faint" role="status">
                Showing {visible.length} of {plural(candidates.length, "candidate")}
              </p>
            </>
          )}
        </Card>
      )}
    </Page>
  );
}

function FilterSelect({ label, all, value, onChange, options }) {
  return (
    <Select value={value} onChange={(event) => onChange(event.target.value)} aria-label={label} className="sm:w-44">
      <option value="all">{all}</option>
      {options.map((option) => (
        <option key={option.id} value={option.id}>
          {option.label}
        </option>
      ))}
    </Select>
  );
}

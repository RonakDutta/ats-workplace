import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Page, PageHeader, PageStatus } from "../../components/Page";
import { ButtonLink } from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import EmptyState from "../../components/ui/EmptyState";
import BulkBar from "../../features/candidates/BulkBar";
import CandidateFilters from "../../features/candidates/CandidateFilters";
import CandidateTable from "../../features/candidates/CandidateTable";
import useCandidateActions from "../../features/candidates/useCandidateActions";
import useLoad from "../../hooks/useLoad";
import useSelection from "../../hooks/useSelection";
import { SORTS, filterCandidates } from "../../lib/candidates";
import { getAllCandidates } from "../../services/api";

export default function CandidatesPage() {
  const { data: candidates, failed, setData, retry } = useLoad(getAllCandidates);
  if (!candidates) return <PageStatus title="Candidates" failed={failed} what="your candidates" onRetry={retry} />;

  return (
    <Page>
      <PageHeader title="Candidates" intro="Everyone you have scored, across all roles." />
      {candidates.length > 0 ? (
        <Everyone candidates={candidates} setList={setData} />
      ) : (
        <Card>
          <EmptyState
            title="No candidates yet"
            description="Add resumes to a role and everyone is listed here."
            action={<ButtonLink to="/roles">Open your roles</ButtonLink>}
          />
        </Card>
      )}
    </Page>
  );
}

function Everyone({ candidates, setList }) {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") ?? "all";
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("score");
  const actions = useCandidateActions(setList);
  const visible = filterCandidates(candidates, { query, status }).sort(SORTS[sort].compare);
  const selection = useSelection(visible);

  return (
    <>
      <CandidateFilters
        candidates={candidates}
        status={status}
        onStatus={(next) => setParams(next === "all" ? {} : { status: next }, { replace: true })}
        query={query}
        onQuery={setQuery}
        sort={sort}
        onSort={setSort}
        searchLabel="Name, role or skill"
      />
      <Card flush>
        {visible.length > 0 ? (
          <CandidateTable candidates={visible} actions={actions} selection={selection} showRole />
        ) : (
          <EmptyState title="No one matches" description="Try a different search or filter." />
        )}
      </Card>
      <BulkBar selected={selection.selected} onClear={selection.clear} actions={actions} />
    </>
  );
}

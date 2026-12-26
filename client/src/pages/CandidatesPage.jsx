import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Page, PageHeader } from "../components/Page";
import PageStatus from "../components/PageStatus";
import EmptyState from "../components/ui/EmptyState";
import { SearchInput, Select } from "../components/ui/Field";
import FilterChips from "../components/ui/FilterChips";
import BulkBar from "../features/candidates/BulkBar";
import CandidatePanel from "../features/candidates/CandidatePanel";
import CandidateTable from "../features/candidates/CandidateTable";
import useCandidateActions from "../features/candidates/useCandidateActions";
import useLoad from "../hooks/useLoad";
import useOpenItem from "../hooks/useOpenItem";
import useSelection from "../hooks/useSelection";
import { SORTS, STATUSES, countByStatus, filterCandidates } from "../lib/candidates";
import { SCORE_TIERS } from "../lib/score";
import { getAllCandidates } from "../services/api";

export default function CandidatesPage() {
  const { data: candidates, failed, setData, retry } = useLoad(getAllCandidates);
  return candidates?.length > 0 ? (
    <Everyone candidates={candidates} setList={setData} />
  ) : (
    <Page>
      <PageHeader title="Candidates" />
      {candidates ? (
        <EmptyState title="No candidates yet" description="Add resumes to a role and they will be listed here." />
      ) : (
        <PageStatus failed={failed} what="your candidates" onRetry={retry} />
      )}
    </Page>
  );
}

function Everyone({ candidates, setList }) {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") ?? "all";
  const [query, setQuery] = useState("");
  const [tier, setTier] = useState("all");
  const [sort, setSort] = useState("score");
  const { openId, open, close } = useOpenItem("candidate");
  const actions = useCandidateActions(setList);

  const visible = filterCandidates(candidates, { query, status, tier }).sort(SORTS[sort].compare);
  const selection = useSelection(visible);
  const opened = candidates.find(({ id }) => id === openId);

  return (
    <Page panel={opened && <CandidatePanel candidate={opened} list={visible} onOpen={open} onClose={close} actions={actions} />}>
      <PageHeader title="Candidates" intro="Everyone you have scored, across all roles." />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 mb-4">
        <FilterChips
          label="Filter by decision"
          options={[{ id: "all", label: "Everyone" }, ...STATUSES]}
          counts={countByStatus(candidates)}
          value={status}
          onChange={(value) => setParams(value === "all" ? {} : { status: value }, { replace: true })}
        />
        <div className="flex flex-wrap gap-2 w-full @3xl:w-auto @3xl:ml-auto">
          <SearchInput
            label="Name, role or skill"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full sm:w-52"
          />
          <Select value={tier} onChange={(event) => setTier(event.target.value)} aria-label="Match" className="flex-1 min-w-0 sm:flex-none">
            <option value="all">Any match</option>
            {SCORE_TIERS.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </Select>
          <Select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort by" className="flex-1 min-w-0 sm:flex-none">
            {Object.entries(SORTS).map(([id, { label }]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {visible.length > 0 ? (
        <CandidateTable
          candidates={visible}
          activeId={openId}
          onOpen={open}
          actions={actions}
          selection={selection}
          showRole
        />
      ) : (
        <EmptyState title="No one matches" description="Try a different search or filter." />
      )}
      <BulkBar selected={selection.selected} onClear={selection.clear} actions={actions} />
    </Page>
  );
}

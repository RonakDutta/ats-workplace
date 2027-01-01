import React from "react";
import { SearchInput, Select } from "../../components/ui/Field";
import Segmented from "../../components/ui/Segmented";
import { SORTS, STATUSES, countByStatus } from "../../lib/candidates";

/** Decision, search and order, above every list of candidates. */
export default function CandidateFilters({ candidates, status, onStatus, query, onQuery, sort, onSort, searchLabel }) {
  const counts = countByStatus(candidates);
  return (
    <div className="flex flex-wrap items-center gap-2 mb-3">
      <Segmented
        label="Filter by decision"
        value={status}
        onChange={onStatus}
        options={[{ id: "all", label: "All" }, ...STATUSES].map(({ id, label }) => ({ value: id, label, count: counts[id] }))}
      />
      <div className="flex gap-2 w-full @3xl:w-auto @3xl:ml-auto">
        <SearchInput label={searchLabel} value={query} onChange={(event) => onQuery(event.target.value)} className="flex-1 min-w-0 @3xl:flex-none @3xl:w-56" />
        <Select value={sort} onChange={(event) => onSort(event.target.value)} aria-label="Sort by">
          {Object.entries(SORTS).map(([id, { label }]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}

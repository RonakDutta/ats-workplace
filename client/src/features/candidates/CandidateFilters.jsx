import React from "react";
import { SearchInput, Select } from "../../components/ui/Field";
import Segmented from "../../components/ui/Segmented";
import { SORTS, STATUSES, countByStatus } from "../../lib/candidates";

/** Decision, search and order, above every list of candidates. The decisions become a menu where they do not fit side by side. */
export default function CandidateFilters({ candidates, status, onStatus, query, onQuery, sort, onSort, searchLabel }) {
  const counts = countByStatus(candidates);
  const decisions = [{ id: "all", label: "All" }, ...STATUSES].map(({ id, label }) => ({ value: id, label, count: counts[id] }));
  return (
    <div className="flex flex-wrap items-center gap-2 mb-3">
      <div className="hidden @lg:block @max-3xl:w-full">
        <Segmented label="Filter by decision" value={status} onChange={onStatus} options={decisions} />
      </div>
      <div className="flex flex-wrap gap-2 w-full @3xl:w-auto @3xl:ml-auto">
        <SearchInput
          label={searchLabel}
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          className="w-full min-w-0 @lg:w-auto @lg:flex-1 @3xl:flex-none @3xl:w-56"
        />
        <Select value={status} onChange={(event) => onStatus(event.target.value)} aria-label="Filter by decision" className="flex-1 @lg:hidden">
          {decisions.map(({ value, label, count }) => (
            <option key={value} value={value}>
              {label} ({count})
            </option>
          ))}
        </Select>
        <Select className="flex-1 @lg:flex-none" value={sort} onChange={(event) => onSort(event.target.value)} aria-label="Sort by">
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

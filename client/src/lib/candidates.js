import { tierFor } from "./score";

export const STATUSES = [
  { id: "new", label: "To review" },
  { id: "shortlisted", label: "Shortlisted" },
  { id: "maybe", label: "Maybe" },
  { id: "rejected", label: "Rejected" },
];

export const statusLabel = (id) => STATUSES.find((status) => status.id === id)?.label ?? "To review";

/** The name read from the resume, or a tidied up file name when none was found. */
export function displayName(candidate) {
  if (candidate.name) return candidate.name;
  const fromFile = candidate.filename.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").trim();
  return fromFile || candidate.filename;
}

export function formatYears(years) {
  if (years == null) return null;
  if (years < 1) return "Under 1 year";
  const rounded = Math.round(years);
  return `${rounded} ${rounded === 1 ? "year" : "years"}`;
}

/** "3 of 4", or null when the job named no skills. */
export function skillCoverage(candidate) {
  const matched = candidate.matched_skills?.length ?? 0;
  const total = matched + (candidate.missing_skills?.length ?? 0);
  return total > 0 ? `${matched} of ${total}` : null;
}

export const candidatePath = (candidate) => `/role/${candidate.role_id}/candidate/${candidate.id}`;

export const SORTS = {
  score: { label: "Best match", compare: (a, b) => b.score - a.score },
  recent: { label: "Newest", compare: (a, b) => new Date(b.created_at) - new Date(a.created_at) },
  name: { label: "Name", compare: (a, b) => displayName(a).localeCompare(displayName(b)) },
};

export function filterCandidates(candidates, { query = "", status = "all", tier = "all" }) {
  const term = query.trim().toLowerCase();
  return candidates.filter((candidate) => {
    if (status !== "all" && candidate.status !== status) return false;
    if (tier !== "all" && tierFor(candidate.score).id !== tier) return false;
    if (!term) return true;

    const searchable = [
      displayName(candidate),
      candidate.filename,
      candidate.role_title,
      ...(candidate.all_candidate_skills ?? candidate.matched_skills ?? []),
    ];
    return searchable.some((text) => text?.toLowerCase().includes(term));
  });
}

export function countByStatus(candidates) {
  const counts = { all: candidates.length };
  for (const { id } of STATUSES) {
    counts[id] = candidates.filter((candidate) => candidate.status === id).length;
  }
  return counts;
}

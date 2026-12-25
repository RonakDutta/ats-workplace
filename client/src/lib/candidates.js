import { tierFor } from "./score";

export const STATUSES = [
  { id: "new", label: "To review", tone: "tone-blue" },
  { id: "shortlisted", label: "Shortlisted", tone: "tone-green" },
  { id: "maybe", label: "Maybe", tone: "tone-yellow" },
  { id: "rejected", label: "Rejected", tone: "tone-pink" },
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

/** Every skill the job asked for, split into the ones on the resume and the ones that are not. */
export function askedSkills(report) {
  return {
    found: [...(report.matched_skills ?? []), ...(report.matched_preferred ?? [])],
    missing: [...(report.missing_skills ?? []), ...(report.missing_preferred ?? [])],
  };
}

/** Marks for `Highlight`: green for what the resume has, pink for what it lacks. */
export function skillMarks(report) {
  const { found, missing } = askedSkills(report);
  return [
    { words: missing, tone: "tone-pink" },
    { words: found, tone: "tone-green" },
  ];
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

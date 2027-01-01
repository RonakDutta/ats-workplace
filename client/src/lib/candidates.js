import { tierFor } from "./score";

export const STATUSES = [
  { id: "new", label: "To review", tone: "tone-info" },
  { id: "shortlisted", label: "Shortlisted", tone: "tone-good" },
  { id: "maybe", label: "Maybe", tone: "tone-warn" },
  { id: "rejected", label: "Rejected", tone: "tone-bad" },
];

/** What can be decided about someone, and the key that does it on their page. */
export const DECISIONS = [
  { id: "shortlisted", label: "Shortlist", key: "s", tone: "tone-good" },
  { id: "maybe", label: "Maybe", key: "m", tone: "tone-warn" },
  { id: "rejected", label: "Reject", key: "r", tone: "tone-bad" },
];

/** How many people got each decision, best first, for `SplitBar`. `countOf` gives the number for a status. */
export const decisionParts = (countOf) =>
  ["shortlisted", "maybe", "new", "rejected"].map((id) => ({
    ...STATUSES.find((status) => status.id === id),
    value: countOf(id),
  }));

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

/** Marks for `Highlight`: what the resume has, and what it lacks. Extras it lacks are grey. */
export function skillMarks(report) {
  const { found } = askedSkills(report);
  return [
    { words: report.missing_skills ?? [], tone: "tone-bad" },
    { words: report.missing_preferred ?? [], tone: "tone-plain" },
    { words: found, tone: "tone-good" },
  ];
}

/** People whose resume says how long they have worked. Without that they have no place on the talent map. */
export const canBeMapped = (candidates) => candidates.filter(({ years_experience }) => years_experience != null);

export const candidatePath = (candidate) => `/roles/${candidate.role_id}/candidates/${candidate.id}`;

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

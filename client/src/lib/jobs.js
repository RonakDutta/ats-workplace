/** How far an application got. The order is the order of the board. */
export const STAGES = [
  { id: "saved", label: "Saved", tone: "tone-grey" },
  { id: "applied", label: "Applied", tone: "tone-blue" },
  { id: "interview", label: "Interview", tone: "tone-yellow" },
  { id: "offer", label: "Offer", tone: "tone-green" },
  { id: "rejected", label: "Rejected", tone: "tone-pink" },
];

export const JOB_SORTS = {
  score: { label: "Best match", compare: (a, b) => (b.score ?? -1) - (a.score ?? -1) },
  recent: { label: "Newest", compare: (a, b) => new Date(b.created_at) - new Date(a.created_at) },
  name: { label: "Name", compare: (a, b) => a.title.localeCompare(b.title) },
};

export function countByStage(jobs) {
  const counts = { all: jobs.length };
  for (const { id } of STAGES) counts[id] = jobs.filter(({ stage }) => stage === id).length;
  return counts;
}

/** Every job and resume pair whose score is missing or out of date. */
export const pendingChecks = (jobs) =>
  jobs.flatMap((job) =>
    job.scores
      .filter(({ needs_check }) => needs_check)
      .map(({ resume_id, resume_name }) => ({ jobId: job.id, jobTitle: job.title, resumeId: resume_id, resumeName: resume_name })),
  );

/** Must-have skills missing from the resume, the most often asked for first. */
export function countGaps(jobs) {
  const counts = new Map();
  for (const skill of jobs.flatMap((job) => job.missing_skills ?? [])) {
    counts.set(skill, (counts.get(skill) ?? 0) + 1);
  }
  return [...counts]
    .map(([skill, count]) => ({ skill, count }))
    .sort((a, b) => b.count - a.count || a.skill.localeCompare(b.skill));
}

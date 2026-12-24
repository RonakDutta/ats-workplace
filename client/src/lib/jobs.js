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

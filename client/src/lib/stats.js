import { SCORE_TIERS, tierFor } from "./score";

/** Numbers behind the charts. `reports` are candidates or a job seeker's scored jobs. */

export const average = (values) =>
  values.length > 0 ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null;

/** How many reports are strong, possible and weak, for `SplitBar`. */
export const countTiers = (reports, labelKey = "label") =>
  SCORE_TIERS.map((tier) => ({
    id: tier.id,
    label: tier[labelKey],
    note: tier.range,
    tone: tier.tone,
    value: reports.filter(({ score }) => tierFor(score).id === tier.id).length,
  }));

/** Scores in steps of ten, for `ColumnChart`. A score of 100 belongs to the last step. */
export const scoreSteps = (reports) =>
  Array.from({ length: 10 }, (_, index) => {
    const from = index * 10;
    const to = index === 9 ? 100 : from + 9;
    return {
      id: String(from),
      axis: String(from),
      label: `Scored ${from} to ${to}`,
      tone: tierFor(from).tone,
      value: reports.filter(({ score }) => score >= from && score <= to).length,
    };
  });

/** Each must-have skill, how often it was asked for, and how often it was there. Most asked first. */
export function countSkills(reports) {
  const skills = new Map();
  const count = (names, key) => {
    for (const skill of names ?? []) {
      const row = skills.get(skill) ?? { skill, found: 0, missing: 0 };
      skills.set(skill, { ...row, [key]: row[key] + 1 });
    }
  };
  for (const report of reports) {
    count(report.matched_skills, "found");
    count(report.missing_skills, "missing");
  }
  return [...skills.values()].sort(
    (a, b) => b.found + b.missing - (a.found + a.missing) || b.missing - a.missing || a.skill.localeCompare(b.skill),
  );
}

/** The skills missing most often, worst first. */
export const countGaps = (reports) =>
  countSkills(reports)
    .filter(({ missing }) => missing > 0)
    .sort((a, b) => b.missing - a.missing || a.skill.localeCompare(b.skill));

const dayKey = (date) => [date.getFullYear(), date.getMonth(), date.getDate()].join("-");

/** How many items were added on each of the last `days` days, quiet ones included. */
export function countPerDay(items, days) {
  const counts = new Map();
  for (const { created_at } of items) {
    const key = dayKey(new Date(created_at));
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return Array.from({ length: days }, (_, index) => {
    const day = new Date();
    day.setDate(day.getDate() - (days - 1 - index));
    return {
      id: dayKey(day),
      axis: String(day.getDate()),
      label: day.toLocaleDateString(undefined, { day: "numeric", month: "long" }),
      value: counts.get(dayKey(day)) ?? 0,
    };
  });
}

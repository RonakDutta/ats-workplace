/** Made up, for the example on the landing page. One resume against three jobs, and one role with its applicants. */

const QUOTES = {
  React: "Rebuilt the reporting dashboard in React, cutting load time by 40%",
  TypeScript: "Moved 200 components to TypeScript without pausing releases",
  Jest: "Set up Jest tests that run on every change",
  Accessibility: "Led the accessibility review that reached WCAG AA",
  "Node.js": "Built the export service in Node.js, used by 300 teams",
  SQL: "Wrote the SQL behind the weekly usage report",
};

const job = (id, title, summary, [skills, similarity], found, missing, extraFound = [], extraMissing = []) => ({
  id,
  title,
  report: {
    score: Math.round((skills + similarity) / 2),
    ai_summary: summary,
    matched_skills: found,
    missing_skills: missing,
    matched_preferred: extraFound,
    missing_preferred: extraMissing,
    breakdown: { keyword_score: skills, semantic_score: similarity, keyword_weight: 0.5 },
    evidence: [...found, ...extraFound].map((skill) => ({ skill, quote: QUOTES[skill] })),
  },
});

export const JOBS = [
  job(
    "frontend",
    "Frontend Engineer",
    "Most of what the job asks for is on the resume, with a line that proves it. GraphQL is the one gap to close.",
    [86, 82],
    ["React", "TypeScript", "Jest"],
    ["GraphQL"],
    ["Accessibility"],
  ),
  job(
    "fullstack",
    "Full Stack Developer",
    "The front half is covered. The job also runs its own servers, and the resume says little about that.",
    [60, 74],
    ["React", "TypeScript", "Node.js"],
    ["Docker", "PostgreSQL"],
    [],
    ["AWS"],
  ),
  job(
    "data",
    "Data Engineer",
    "A different line of work. Only SQL carries over, so time is better spent on a closer match.",
    [18, 34],
    ["SQL"],
    ["Python", "Apache Airflow", "Apache Spark"],
    [],
    ["AWS"],
  ),
];

const person = (id, name, score, years_experience, status) => ({ id, name, score, years_experience, status, role_title: "Frontend Engineer" });

export const PEOPLE = [
  person("1", "Maya Chen", 92, 9, "shortlisted"),
  person("2", "Jon Berg", 87, 6, "shortlisted"),
  person("3", "Priya Nair", 81, 11, "new"),
  person("4", "Sam Rivera", 74, 4, "new"),
  person("5", "Ines Laurent", 68, 8, "maybe"),
  person("6", "Omar Haddad", 63, 3, "new"),
  person("7", "Lena Fischer", 52, 12, "maybe"),
  person("8", "Kofi Mensah", 41, 5, "rejected"),
  person("9", "Tom Baker", 27, 7, "rejected"),
  person("10", "Ana Souza", 19, 2, "rejected"),
];

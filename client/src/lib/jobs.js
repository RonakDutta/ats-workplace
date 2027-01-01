/** Helpers for the jobs a resume was scored against. */
export const JOB_SORTS = {
  recent: { label: "Newest first", compare: (a, b) => new Date(b.created_at) - new Date(a.created_at) },
  score: { label: "Best score first", compare: (a, b) => (b.score ?? -1) - (a.score ?? -1) },
  name: { label: "Name", compare: (a, b) => a.title.localeCompare(b.title) },
};

const MAX_TITLE = 80;

/** A name for a job when none was typed: the first line of the post. */
export function titleFrom(description) {
  const line = description
    .split("\n")
    .map((text) => text.replace(/^[#*\s]+/, "").trim())
    .find(Boolean);
  if (!line) return "";
  return line.length > MAX_TITLE ? `${line.slice(0, MAX_TITLE).trimEnd()}...` : line;
}

/** "Frontend Engineer at Acme" gives "Acme". Without a company it is the whole title. */
export const companyOf = (title) => title.split(/ at /i).at(-1);

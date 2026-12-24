import { displayName, statusLabel } from "./candidates";
import { tierFor } from "./score";

const COLUMNS = {
  Candidate: displayName,
  Email: (candidate) => candidate.email,
  Phone: (candidate) => candidate.phone,
  Years: (candidate) => candidate.years_experience,
  Score: (candidate) => candidate.score,
  Match: (candidate) => tierFor(candidate.score).label,
  Decision: (candidate) => statusLabel(candidate.status),
  "Matched skills": (candidate) => candidate.matched_skills?.join("; "),
  "Missing skills": (candidate) => candidate.missing_skills?.join("; "),
  Summary: (candidate) => candidate.ai_summary,
  Notes: (candidate) => candidate.notes,
  File: (candidate) => candidate.filename,
};

function cell(value) {
  let text = String(value ?? "");
  // A spreadsheet would run text starting like this as a formula. Phone
  // numbers such as +44 20 are left alone.
  if (/^[=+\-@\t\r]/.test(text) && !/^\+[\d\s().-]+$/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function candidatesToCsv(candidates) {
  const rows = candidates.map((candidate) => Object.values(COLUMNS).map((read) => read(candidate)));
  return [Object.keys(COLUMNS), ...rows].map((row) => row.map(cell).join(",")).join("\r\n");
}

export function downloadCsv(filename, csv) {
  // The BOM keeps Excel from mangling names such as Zoë.
  const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "role";
}

import pool from "../config/db.js";
import { HttpError } from "../middleware/errorMiddleware.js";
import { scoreResume } from "../services/mlService.js";

const STATUSES = ["new", "shortlisted", "maybe", "rejected"];
const MAX_NOTES = 5000;

/**
 * What the client gets for a candidate. The resume text is left out because it
 * is long and only the server needs it, to score again.
 */
export const CANDIDATE_COLUMNS = `
  candidates.id, candidates.role_id, roles.title AS role_title, candidates.filename,
  candidates.name, candidates.email, candidates.phone, candidates.years_experience,
  candidates.score, candidates.breakdown, candidates.required_years,
  candidates.matched_skills, candidates.missing_skills,
  candidates.matched_preferred, candidates.missing_preferred,
  candidates.all_candidate_skills, candidates.evidence,
  candidates.ai_summary, candidates.summary_source,
  candidates.status, candidates.notes, candidates.created_at, candidates.scored_at,
  candidates.resume_text IS NOT NULL AS can_rescore,
  COALESCE(roles.description_changed_at > candidates.scored_at, FALSE) AS is_outdated`;

const getCandidate = async (id) => {
  const result = await pool.query(
    `SELECT ${CANDIDATE_COLUMNS}
     FROM candidates JOIN roles ON roles.id = candidates.role_id
     WHERE candidates.id = $1`,
    [id],
  );
  return result.rows[0];
};

/** The columns that hold a score, in the order the queries below use them. */
const scoreValues = (result) => [
  result.score,
  JSON.stringify(result.matched_skills),
  JSON.stringify(result.missing_skills),
  JSON.stringify(result.all_candidate_skills),
  JSON.stringify(result.matched_preferred),
  JSON.stringify(result.missing_preferred),
  JSON.stringify(result.evidence),
  JSON.stringify(result.breakdown),
  result.required_years,
  result.ai_summary,
  result.summary_source,
  result.profile.name,
  result.profile.email,
  result.profile.phone,
  result.profile.years_experience,
  result.resume_text,
];

export const saveCandidate = async (roleId, filename, result) => {
  const saved = await pool.query(
    `INSERT INTO candidates
       (score, matched_skills, missing_skills, all_candidate_skills, matched_preferred,
        missing_preferred, evidence, breakdown, required_years, ai_summary, summary_source,
        name, email, phone, years_experience, resume_text, role_id, filename)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
     RETURNING id`,
    [...scoreValues(result), roleId, filename],
  );
  return getCandidate(saved.rows[0].id);
};

export const getAllCandidates = async (req, res) => {
  const candidates = await pool.query(
    `SELECT ${CANDIDATE_COLUMNS}
     FROM candidates JOIN roles ON roles.id = candidates.role_id
     WHERE roles.user_id = $1
     ORDER BY candidates.score DESC, candidates.created_at DESC`,
    [req.user.id],
  );
  res.json(candidates.rows);
};

export const updateCandidate = async (req, res) => {
  const { status, notes } = req.body ?? {};

  if (status !== undefined && !STATUSES.includes(status)) {
    throw new HttpError(400, "Unknown status.");
  }
  if (notes !== undefined && (typeof notes !== "string" || notes.length > MAX_NOTES)) {
    throw new HttpError(400, `Notes can be up to ${MAX_NOTES} characters.`);
  }

  const updated = await pool.query(
    `UPDATE candidates
     SET status = COALESCE($1, status), notes = COALESCE($2, notes)
     FROM roles
     WHERE roles.id = candidates.role_id AND candidates.id = $3 AND roles.user_id = $4
     RETURNING candidates.id`,
    [status ?? null, notes ?? null, req.params.id, req.user.id],
  );
  if (updated.rows.length === 0) throw new HttpError(404, "Candidate not found.");
  res.json(await getCandidate(updated.rows[0].id));
};

export const deleteCandidate = async (req, res) => {
  const deleted = await pool.query(
    `DELETE FROM candidates
     USING roles
     WHERE roles.id = candidates.role_id AND candidates.id = $1 AND roles.user_id = $2
     RETURNING candidates.id`,
    [req.params.id, req.user.id],
  );
  if (deleted.rows.length === 0) throw new HttpError(404, "Candidate not found.");
  res.json({ message: "Candidate deleted successfully." });
};

/** Scores a saved resume again, against the role's current description. */
export const rescoreCandidate = async (req, res) => {
  const { apiKey, strictness } = req.body ?? {};

  const found = await pool.query(
    `SELECT candidates.id, candidates.resume_text, roles.description
     FROM candidates JOIN roles ON roles.id = candidates.role_id
     WHERE candidates.id = $1 AND roles.user_id = $2`,
    [req.params.id, req.user.id],
  );
  const candidate = found.rows[0];
  if (!candidate) throw new HttpError(404, "Candidate not found.");
  if (!candidate.resume_text) {
    throw new HttpError(400, "This resume was added before re-scoring existed. Upload it again.");
  }

  const startedAt = new Date();
  const result = await scoreResume({
    resumeText: candidate.resume_text,
    description: candidate.description,
    apiKey,
    strictness,
  });

  await pool.query(
    `UPDATE candidates
     SET score = $1, matched_skills = $2, missing_skills = $3, all_candidate_skills = $4,
         matched_preferred = $5, missing_preferred = $6, evidence = $7, breakdown = $8,
         required_years = $9, ai_summary = $10, summary_source = $11, name = $12, email = $13,
         phone = $14, years_experience = $15, resume_text = $16, scored_at = $17
     WHERE id = $18`,
    [...scoreValues(result), startedAt, candidate.id],
  );
  res.json(await getCandidate(candidate.id));
};

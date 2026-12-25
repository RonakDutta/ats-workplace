import pool from "../config/db.js";
import { HttpError } from "../middleware/errorMiddleware.js";
import { scoreResume } from "../services/mlService.js";
import { findResume } from "./resumeController.js";

const STAGES = ["saved", "applied", "interview", "offer", "rejected"];

const readTitle = (value) => {
  const title = String(value ?? "").trim();
  if (!title) throw new HttpError(400, "Give the job a name.");
  return title;
};

const readDescription = (value) => {
  const description = String(value ?? "").trim();
  if (!description) throw new HttpError(400, "Paste the job description.");
  return description;
};

/**
 * One row for each job and resume of a user. A resume that was not checked
 * against the job yet has no score. `needs_check` is also true when the resume
 * or the description changed after the score was made.
 */
const ROWS = `
  SELECT jobs.id, jobs.title, jobs.description, jobs.stage, jobs.created_at,
         jobs.resume_id AS picked_id,
         resumes.id AS resume_id, resumes.name AS resume_name,
         job_scores.score, job_scores.previous_score, job_scores.result, job_scores.checked_at,
         COALESCE(
           GREATEST(resumes.updated_at, jobs.description_changed_at) > job_scores.checked_at,
           TRUE
         ) AS needs_check
  FROM jobs
  LEFT JOIN resumes ON resumes.user_id = jobs.user_id
  LEFT JOIN job_scores ON job_scores.job_id = jobs.id AND job_scores.resume_id = resumes.id
  WHERE jobs.user_id = $1`;
const ORDER = "ORDER BY jobs.created_at DESC, jobs.id, job_scores.score DESC NULLS LAST, resumes.created_at";

/**
 * A job as the client gets it: every resume's score, best first, and the full
 * report of the one in use. That is the resume they picked, or else the best.
 */
const toJob = (rows) => {
  const { id, title, description, stage, created_at, picked_id } = rows[0];
  const checked = rows.filter((row) => row.score !== null);
  const used = checked.find((row) => row.resume_id === picked_id) ?? checked[0];

  return {
    ...used?.result,
    id,
    title,
    description,
    stage,
    created_at,
    is_picked: Boolean(used) && used.resume_id === picked_id,
    resume_id: used?.resume_id ?? null,
    resume_name: used?.resume_name ?? null,
    score: used?.score ?? null,
    previous_score: used?.previous_score ?? null,
    scores: rows
      .filter((row) => row.resume_id !== null)
      .map(({ resume_id, resume_name, score, needs_check }) => ({ resume_id, resume_name, score, needs_check })),
  };
};

const findJob = async (jobId, userId) => {
  const { rows } = await pool.query(`${ROWS} AND jobs.id = $2 ${ORDER}`, [userId, jobId]);
  if (rows.length === 0) throw new HttpError(404, "Job not found.");
  return toJob(rows);
};

/** Saves a job. It has no score until a resume is checked against it. */
export const createJob = async (req, res) => {
  const saved = await pool.query(
    "INSERT INTO jobs (user_id, title, description) VALUES ($1, $2, $3) RETURNING id",
    [req.user.id, readTitle(req.body?.title), readDescription(req.body?.description)],
  );
  res.status(201).json(await findJob(saved.rows[0].id, req.user.id));
};

export const getAllJobs = async (req, res) => {
  const { rows } = await pool.query(`${ROWS} ${ORDER}`, [req.user.id]);
  const byJob = new Map(rows.map((row) => [row.id, []]));
  for (const row of rows) byJob.get(row.id).push(row);
  res.json([...byJob.values()].map(toJob));
};

export const getJobById = async (req, res) => {
  res.json(await findJob(req.params.id, req.user.id));
};

/** Changes only what is sent: `title`, `description`, `stage` or `resume_id`, where null means the best one. */
export const updateJob = async (req, res) => {
  const { title, description, stage, resume_id: resumeId } = req.body ?? {};
  const job = await findJob(req.params.id, req.user.id);

  if (stage !== undefined && !STAGES.includes(stage)) throw new HttpError(400, "Unknown stage.");
  if (resumeId) await findResume(resumeId, req.user.id);

  await pool.query(
    `UPDATE jobs
     SET title = COALESCE($1, title),
         description = COALESCE($2, description),
         stage = COALESCE($3, stage),
         resume_id = CASE WHEN $4 THEN $5::uuid ELSE resume_id END,
         description_changed_at =
           CASE WHEN description = COALESCE($2, description) THEN description_changed_at ELSE NOW() END
     WHERE id = $6`,
    [
      title === undefined ? null : readTitle(title),
      description === undefined ? null : readDescription(description),
      stage ?? null,
      resumeId !== undefined,
      resumeId || null,
      job.id,
    ],
  );
  res.json(await findJob(job.id, req.user.id));
};

/**
 * Scores one resume against the job. The last score is kept to show the change,
 * unless the description changed: that makes it a different job.
 */
export const checkJob = async (req, res) => {
  const job = await findJob(req.params.id, req.user.id);
  const resume = await findResume(req.body?.resume_id ?? null, req.user.id);
  const checkedAt = new Date();

  const { resume_text, profile, score, ...report } = await scoreResume({
    resumeText: resume.resume_text,
    description: job.description,
    apiKey: req.body?.apiKey,
    strictness: req.body?.strictness,
    reader: "candidate",
  });

  await pool.query(
    `INSERT INTO job_scores (job_id, resume_id, score, result, checked_at)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (job_id, resume_id) DO UPDATE
     SET previous_score =
           CASE WHEN (SELECT description_changed_at FROM jobs WHERE id = $1) > job_scores.checked_at
                THEN NULL ELSE job_scores.score END,
         score = $3, result = $4, checked_at = $5`,
    [job.id, resume.id, score, JSON.stringify({ ...report, years_experience: profile.years_experience }), checkedAt],
  );
  res.json(await findJob(job.id, req.user.id));
};

export const deleteJob = async (req, res) => {
  const job = await findJob(req.params.id, req.user.id);
  await pool.query("DELETE FROM jobs WHERE id = $1", [job.id]);
  res.json({ message: "Job deleted successfully." });
};

import pool from "../config/db.js";
import { HttpError } from "../middleware/errorMiddleware.js";
import { scoreResume } from "../services/mlService.js";
import { findResume } from "./resumeController.js";

const readJob = (body) => {
  const title = String(body?.title ?? "").trim();
  const description = String(body?.description ?? "").trim();
  if (!title) throw new HttpError(400, "Give the job a name.");
  if (!description) throw new HttpError(400, "Paste the job description.");
  return { title, description };
};

const findJob = async (jobId, userId) => {
  const found = await pool.query(
    `SELECT jobs.*, resumes.updated_at > jobs.checked_at AS is_outdated
     FROM jobs JOIN resumes ON resumes.user_id = jobs.user_id
     WHERE jobs.id = $1 AND jobs.user_id = $2`,
    [jobId, userId],
  );
  if (found.rows.length === 0) throw new HttpError(404, "Job not found.");
  return found.rows[0];
};

/** The report is stored in one column, but the client gets its fields side by side. */
const toResponse = ({ result, user_id, ...job }) => ({ ...result, ...job });

/** Scores the user's saved resume against a description. */
const checkResume = async (req, description) => {
  const resume = await findResume(req.user.id);
  const checkedAt = new Date();
  const { resume_text, profile, ...report } = await scoreResume({
    resumeText: resume.resume_text,
    description,
    apiKey: req.body?.apiKey,
    strictness: req.body?.strictness,
    reader: "candidate",
  });
  const result = { ...report, years_experience: profile.years_experience };
  return { score: report.score, result: JSON.stringify(result), checkedAt };
};

export const createJob = async (req, res) => {
  const { title, description } = readJob(req.body);
  const { score, result, checkedAt } = await checkResume(req, description);
  const saved = await pool.query(
    `INSERT INTO jobs (user_id, title, description, score, result, checked_at)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id`,
    [req.user.id, title, description, score, result, checkedAt],
  );
  res.status(201).json(toResponse(await findJob(saved.rows[0].id, req.user.id)));
};

export const getAllJobs = async (req, res) => {
  const jobs = await pool.query(
    `SELECT jobs.*, resumes.updated_at > jobs.checked_at AS is_outdated
     FROM jobs JOIN resumes ON resumes.user_id = jobs.user_id
     WHERE jobs.user_id = $1
     ORDER BY jobs.score DESC, jobs.created_at DESC`,
    [req.user.id],
  );
  res.json(jobs.rows.map(toResponse));
};

export const getJobById = async (req, res) => {
  res.json(toResponse(await findJob(req.params.id, req.user.id)));
};

/** A new name is just saved. A new description is a different job, so it is scored again. */
export const updateJob = async (req, res) => {
  const { title, description } = readJob(req.body);
  const job = await findJob(req.params.id, req.user.id);

  if (description === job.description) {
    await pool.query("UPDATE jobs SET title = $1 WHERE id = $2", [title, job.id]);
  } else {
    const { score, result, checkedAt } = await checkResume(req, description);
    await pool.query(
      `UPDATE jobs
       SET title = $1, description = $2, score = $3, previous_score = NULL, result = $4, checked_at = $5
       WHERE id = $6`,
      [title, description, score, result, checkedAt, job.id],
    );
  }
  res.json(toResponse(await findJob(job.id, req.user.id)));
};

/** Scores the job against the resume as it is now, keeping the last score to show the change. */
export const recheckJob = async (req, res) => {
  const job = await findJob(req.params.id, req.user.id);
  const { score, result, checkedAt } = await checkResume(req, job.description);
  await pool.query(
    "UPDATE jobs SET previous_score = score, score = $1, result = $2, checked_at = $3 WHERE id = $4",
    [score, result, checkedAt, job.id],
  );
  res.json(toResponse(await findJob(job.id, req.user.id)));
};

export const deleteJob = async (req, res) => {
  const job = await findJob(req.params.id, req.user.id);
  await pool.query("DELETE FROM jobs WHERE id = $1", [job.id]);
  res.json({ message: "Job deleted successfully." });
};

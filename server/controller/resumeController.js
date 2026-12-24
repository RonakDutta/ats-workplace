import pool from "../config/db.js";
import { HttpError } from "../middleware/errorMiddleware.js";
import { readResume } from "../services/mlService.js";

// The text itself stays on the server. Only scoring needs it.
const PUBLIC_COLUMNS = "filename, skills, profile, updated_at";

export const findResume = async (userId) => {
  const result = await pool.query("SELECT * FROM resumes WHERE user_id = $1", [userId]);
  if (result.rows.length === 0) throw new HttpError(400, "Upload your resume first.");
  return result.rows[0];
};

/** The signed in user's resume, or null before they upload one. */
export const getResume = async (req, res) => {
  const result = await pool.query(`SELECT ${PUBLIC_COLUMNS} FROM resumes WHERE user_id = $1`, [
    req.user.id,
  ]);
  res.json(result.rows[0] ?? null);
};

export const saveResume = async (req, res) => {
  if (!req.file) throw new HttpError(400, "Choose a PDF to upload.");

  const { resume_text, skills, profile } = await readResume(req.file);
  const saved = await pool.query(
    `INSERT INTO resumes (user_id, filename, resume_text, skills, profile)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (user_id) DO UPDATE
     SET filename = $2, resume_text = $3, skills = $4, profile = $5, updated_at = NOW()
     RETURNING ${PUBLIC_COLUMNS}`,
    [req.user.id, req.file.originalname, resume_text, JSON.stringify(skills), JSON.stringify(profile)],
  );
  res.json(saved.rows[0]);
};

/** Deletes the resume and every report made from it. */
export const deleteResume = async (req, res) => {
  await pool.query("DELETE FROM jobs WHERE user_id = $1", [req.user.id]);
  await pool.query("DELETE FROM resumes WHERE user_id = $1", [req.user.id]);
  res.json({ message: "Resume deleted successfully." });
};

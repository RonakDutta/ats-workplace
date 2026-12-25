import pool from "../config/db.js";
import { HttpError } from "../middleware/errorMiddleware.js";
import { readResume } from "../services/mlService.js";

const MAX_RESUMES = 10;
const MAX_NAME = 80;

// Lists only get the opening lines, enough for a small preview.
const LIST_COLUMNS = "id, name, filename, skills, profile, LEFT(resume_text, 900) AS excerpt, created_at, updated_at";

const readName = (value) => {
  const name = String(value ?? "").trim();
  if (!name) throw new HttpError(400, "Give the resume a name.");
  if (name.length > MAX_NAME) throw new HttpError(400, `A name can be up to ${MAX_NAME} characters.`);
  return name;
};

const nameFromFile = (filename) => filename.replace(/\.pdf$/i, "").trim().slice(0, MAX_NAME) || "My resume";

/** The resume with its text, as long as it belongs to this user. */
export const findResume = async (resumeId, userId) => {
  const result = await pool.query("SELECT * FROM resumes WHERE id = $1 AND user_id = $2", [resumeId, userId]);
  if (result.rows.length === 0) throw new HttpError(404, "Resume not found.");
  return result.rows[0];
};

const sendResume = async (res, status, id) => {
  const saved = await pool.query(`SELECT ${LIST_COLUMNS} FROM resumes WHERE id = $1`, [id]);
  res.status(status).json(saved.rows[0]);
};

const readUpload = async (file) => {
  if (!file) throw new HttpError(400, "Choose a PDF to upload.");
  const { resume_text, skills, profile } = await readResume(file);
  return [file.originalname, resume_text, JSON.stringify(skills), JSON.stringify(profile)];
};

export const getAllResumes = async (req, res) => {
  const resumes = await pool.query(
    `SELECT ${LIST_COLUMNS} FROM resumes WHERE user_id = $1 ORDER BY created_at, id`,
    [req.user.id],
  );
  res.json(resumes.rows);
};

/** One resume with everything that could be read from it. */
export const getResumeById = async (req, res) => {
  const { user_id, ...resume } = await findResume(req.params.id, req.user.id);
  res.json(resume);
};

export const createResume = async (req, res) => {
  const name = req.body?.name ? readName(req.body.name) : null;
  const { rows } = await pool.query("SELECT COUNT(*)::int AS count FROM resumes WHERE user_id = $1", [req.user.id]);
  if (rows[0].count >= MAX_RESUMES) {
    throw new HttpError(400, `You can keep up to ${MAX_RESUMES} resumes. Delete one to add another.`);
  }

  const upload = await readUpload(req.file);
  const saved = await pool.query(
    `INSERT INTO resumes (user_id, name, filename, resume_text, skills, profile)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id`,
    [req.user.id, name ?? nameFromFile(req.file.originalname), ...upload],
  );
  await sendResume(res, 201, saved.rows[0].id);
};

/** A newer PDF of the same resume. Its scores stay, marked as out of date. */
export const replaceResumeFile = async (req, res) => {
  const resume = await findResume(req.params.id, req.user.id);
  await pool.query(
    `UPDATE resumes
     SET filename = $1, resume_text = $2, skills = $3, profile = $4, updated_at = NOW()
     WHERE id = $5`,
    [...(await readUpload(req.file)), resume.id],
  );
  await sendResume(res, 200, resume.id);
};

export const renameResume = async (req, res) => {
  const resume = await findResume(req.params.id, req.user.id);
  await pool.query("UPDATE resumes SET name = $1 WHERE id = $2", [readName(req.body?.name), resume.id]);
  await sendResume(res, 200, resume.id);
};

/** Deletes the resume and its scores. The jobs stay. */
export const deleteResume = async (req, res) => {
  const resume = await findResume(req.params.id, req.user.id);
  await pool.query("DELETE FROM resumes WHERE id = $1", [resume.id]);
  res.json({ message: "Resume deleted successfully." });
};

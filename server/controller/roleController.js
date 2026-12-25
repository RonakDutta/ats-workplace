import pool from "../config/db.js";
import { HttpError } from "../middleware/errorMiddleware.js";
import { CANDIDATE_COLUMNS } from "./candidateController.js";

const readRole = (body) => {
  const title = String(body?.title ?? "").trim();
  const description = String(body?.description ?? "").trim();
  if (!title) throw new HttpError(400, "Give the role a name.");
  if (!description) throw new HttpError(400, "Add a job description.");
  return { title, description };
};

/** The role, as long as it belongs to this user. */
export const findRole = async (roleId, userId) => {
  const result = await pool.query("SELECT * FROM roles WHERE id = $1 AND user_id = $2", [
    roleId,
    userId,
  ]);
  if (result.rows.length === 0) throw new HttpError(404, "Role not found.");
  return result.rows[0];
};

export const createRole = async (req, res) => {
  const { title, description } = readRole(req.body);
  const newRole = await pool.query(
    "INSERT INTO roles (title, description, user_id) VALUES ($1, $2, $3) RETURNING *",
    [title, description, req.user.id],
  );
  res.status(201).json(newRole.rows[0]);
};

export const updateRole = async (req, res) => {
  const { title, description } = readRole(req.body);
  const updatedRole = await pool.query(
    `UPDATE roles
     SET title = $1,
         description = $2,
         description_changed_at =
           CASE WHEN description = $2 THEN description_changed_at ELSE NOW() END
     WHERE id = $3 AND user_id = $4
     RETURNING *`,
    [title, description, req.params.id, req.user.id],
  );
  if (updatedRole.rows.length === 0) throw new HttpError(404, "Role not found.");
  res.json(updatedRole.rows[0]);
};

/** Changes the name only, so the description does not have to be sent along. */
export const renameRole = async (req, res) => {
  const title = String(req.body?.title ?? "").trim();
  if (!title) throw new HttpError(400, "Give the role a name.");
  const renamed = await pool.query(
    "UPDATE roles SET title = $1 WHERE id = $2 AND user_id = $3 RETURNING *",
    [title, req.params.id, req.user.id],
  );
  if (renamed.rows.length === 0) throw new HttpError(404, "Role not found.");
  res.json(renamed.rows[0]);
};

export const getAllRoles = async (req, res) => {
  const roles = await pool.query(
    `SELECT roles.id, roles.title, roles.created_at,
            COUNT(candidates.id)::int AS candidate_count,
            COUNT(*) FILTER (WHERE candidates.status = 'new')::int AS new_count,
            COUNT(*) FILTER (WHERE candidates.status = 'shortlisted')::int AS shortlisted_count,
            COUNT(*) FILTER (WHERE candidates.status = 'maybe')::int AS maybe_count,
            COUNT(*) FILTER (WHERE candidates.status = 'rejected')::int AS rejected_count,
            ROUND(AVG(candidates.score))::int AS average_score
     FROM roles
     LEFT JOIN candidates ON candidates.role_id = roles.id
     WHERE roles.user_id = $1
     GROUP BY roles.id
     ORDER BY roles.created_at DESC`,
    [req.user.id],
  );
  res.json(roles.rows);
};

export const getRoleById = async (req, res) => {
  const role = await findRole(req.params.id, req.user.id);
  const candidates = await pool.query(
    `SELECT ${CANDIDATE_COLUMNS}
     FROM candidates
     JOIN roles ON roles.id = candidates.role_id
     WHERE role_id = $1
     ORDER BY score DESC`,
    [role.id],
  );
  res.json({ role, candidates: candidates.rows });
};

export const deleteRole = async (req, res) => {
  const role = await findRole(req.params.id, req.user.id);
  await pool.query("DELETE FROM candidates WHERE role_id = $1", [role.id]);
  await pool.query("DELETE FROM roles WHERE id = $1", [role.id]);
  res.json({ message: "Role deleted successfully." });
};

import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import { JWT_SECRET } from "../config/env.js";
import { HttpError } from "../middleware/errorMiddleware.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 6;
const ACCOUNT_TYPES = ["seeker", "recruiter"];

const asText = (value) => (typeof value === "string" ? value : "");
const cleanEmail = (email) => asText(email).trim().toLowerCase();

const findUser = async (email) => {
  const result = await pool.query("SELECT * FROM users WHERE LOWER(email) = $1", [email]);
  return result.rows[0];
};

const readAccountType = (body) => {
  const type = body?.account_type;
  if (!ACCOUNT_TYPES.includes(type)) throw new HttpError(400, "Choose what you will use this for.");
  return type;
};

const publicUser = ({ id, name, email, account_type }) => ({ id, name, email, account_type });

const sendSession = (res, status, user) => {
  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "1d" });
  res.status(status).json({ token, user: publicUser(user) });
};

export const signup = async (req, res) => {
  const name = asText(req.body?.name).trim();
  const email = cleanEmail(req.body?.email);
  const password = asText(req.body?.password);

  if (!name) throw new HttpError(400, "Please enter your name.");
  if (!EMAIL.test(email)) throw new HttpError(400, "Please enter a valid email address.");
  if (password.length < MIN_PASSWORD) {
    throw new HttpError(400, `Use a password of at least ${MIN_PASSWORD} characters.`);
  }
  const accountType = readAccountType(req.body);
  if (await findUser(email)) throw new HttpError(400, "User already exists.");

  const newUser = await pool.query(
    "INSERT INTO users (name, email, password, account_type) VALUES ($1, $2, $3, $4) RETURNING *",
    [name, email, await bcrypt.hash(password, 10), accountType],
  );
  sendSession(res, 201, newUser.rows[0]);
};

export const login = async (req, res) => {
  const user = await findUser(cleanEmail(req.body?.email));
  const valid = user && (await bcrypt.compare(asText(req.body?.password), user.password));

  if (!valid) throw new HttpError(400, "Invalid credentials.");
  sendSession(res, 200, user);
};

/** Switches between looking for a job and hiring. Nothing saved on either side is lost. */
export const updateAccount = async (req, res) => {
  const updated = await pool.query("UPDATE users SET account_type = $1 WHERE id = $2 RETURNING *", [
    readAccountType(req.body),
    req.user.id,
  ]);
  if (updated.rows.length === 0) throw new HttpError(401, "Please sign in again.");
  res.json(publicUser(updated.rows[0]));
};

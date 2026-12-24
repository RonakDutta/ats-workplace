import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import { JWT_SECRET } from "../config/env.js";
import { HttpError } from "../middleware/errorMiddleware.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 6;

const asText = (value) => (typeof value === "string" ? value : "");
const cleanEmail = (email) => asText(email).trim().toLowerCase();

const findUser = async (email) => {
  const result = await pool.query("SELECT * FROM users WHERE LOWER(email) = $1", [email]);
  return result.rows[0];
};

const sendSession = (res, status, { id, name, email }) => {
  const token = jwt.sign({ id }, JWT_SECRET, { expiresIn: "1d" });
  res.status(status).json({ token, user: { id, name, email } });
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
  if (await findUser(email)) throw new HttpError(400, "User already exists.");

  const newUser = await pool.query(
    "INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING *",
    [name, email, await bcrypt.hash(password, 10)],
  );
  sendSession(res, 201, newUser.rows[0]);
};

export const login = async (req, res) => {
  const user = await findUser(cleanEmail(req.body?.email));
  const valid = user && (await bcrypt.compare(asText(req.body?.password), user.password));

  if (!valid) throw new HttpError(400, "Invalid credentials.");
  sendSession(res, 200, user);
};

import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/env.js";
import { HttpError } from "./errorMiddleware.js";

export const authenticateToken = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) throw new HttpError(401, "Access denied. Please log in.");

  try {
    req.user = jwt.verify(token, JWT_SECRET);
  } catch {
    throw new HttpError(401, "Invalid or expired token.");
  }
  next();
};

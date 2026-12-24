import axios from "axios";
import FormData from "form-data";
import { ML_SERVICE_URL } from "../config/env.js";
import { HttpError } from "../middleware/errorMiddleware.js";

const TIMEOUT = 2 * 60 * 1000;
const DEFAULT_STRICTNESS = 50;

const readStrictness = (value) => {
  const number = Number(value ?? DEFAULT_STRICTNESS);
  return Number.isFinite(number) ? Math.round(Math.min(100, Math.max(0, number))) : DEFAULT_STRICTNESS;
};

const post = async (path, form) => {
  try {
    const response = await axios.post(`${ML_SERVICE_URL}${path}`, form, {
      headers: form.getHeaders(),
      timeout: TIMEOUT,
    });
    return response.data;
  } catch (error) {
    // The message only: the full error holds the user's API key.
    console.error("ML service:", error.message);
    const detail = error.response?.status === 400 && error.response.data?.detail;
    if (typeof detail === "string") throw new HttpError(400, detail);
    throw new HttpError(502, "The scoring service is not responding. Try again in a minute.");
  }
};

/**
 * Scores one resume, given either as an uploaded PDF or as text read earlier.
 * `reader` is who the summary speaks to: "recruiter" or "candidate".
 */
export const scoreResume = async ({ file, resumeText, description, apiKey, strictness, reader = "recruiter" }) => {
  const form = new FormData();
  form.append("description", description);
  form.append("api_key", String(apiKey ?? "").trim());
  form.append("strictness", readStrictness(strictness));
  form.append("reader", reader);
  if (file) form.append("file", file.buffer, file.originalname);
  else form.append("resume_text", resumeText);
  return post("/api/match", form);
};

/** Reads the text, skills and contact details of a PDF, without scoring it. */
export const readResume = async (file) => {
  const form = new FormData();
  form.append("file", file.buffer, file.originalname);
  return post("/api/resume", form);
};

import axios from "axios";
import { SAVED, announce } from "../lib/events";
import { clearSession, getToken } from "../lib/session";
import { isDeleted } from "../lib/undo";

const getBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (!envUrl) return "https://ats-workplace-backend.onrender.com/api";
  return envUrl.endsWith("/api") ? envUrl : `${envUrl.replace(/\/+$/, "")}/api`;
};

const api = axios.create({
  baseURL: getBaseUrl(),
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => {
    if (response.config.method !== "get") announce(SAVED);
    return response;
  },
  (error) => {
    if (
      error.response &&
      (error.response.status === 401 || error.response.status === 403)
    ) {
      if (typeof window !== "undefined" && window.location.pathname !== "/auth") {
        clearSession();
        window.location.href = "/auth";
      }
    }
    return Promise.reject(error);
  },
);

const data = (request) => request.then((response) => response.data);
const visible = (items) => items.filter(({ id }) => !isDeleted(id));

// Auth
export const loginUser = (email, password) =>
  data(api.post("/auth/login", { email, password }));

export const signupUser = (name, email, password, accountType) =>
  data(api.post("/auth/signup", { name, email, password, account_type: accountType }));

export const changeAccountType = (accountType) =>
  data(api.patch("/account", { account_type: accountType }));

// Roles
export const getAllRoles = () => data(api.get("/roles"));
export const getRoleById = async (id) => {
  const { role, candidates } = await data(api.get(`/roles/${id}`));
  return { role, candidates: visible(candidates) };
};
export const createRole = (role) => data(api.post("/roles", role));
export const updateRole = (id, role) => data(api.put(`/roles/${id}`, role));
export const renameRole = (id, title) => data(api.patch(`/roles/${id}`, { title }));
export const deleteRole = (id) => data(api.delete(`/roles/${id}`));

// Candidates
export const getAllCandidates = async () => visible(await data(api.get("/candidates")));
export const updateCandidate = (id, changes) => data(api.patch(`/candidates/${id}`, changes));
export const deleteCandidate = (id) => data(api.delete(`/candidates/${id}`));

/** Scores a saved resume again. `options` holds the API key and strictness. */
export const rescoreCandidate = (id, options) => data(api.post(`/candidates/${id}/rescore`, options));

/** Scores one PDF and returns `{ candidates, failed }`. */
export const analyzeResume = (roleId, file, { apiKey, strictness }) => {
  const form = new FormData();
  form.append("roleId", roleId);
  form.append("apiKey", apiKey);
  form.append("strictness", strictness);
  form.append("candidates", file);
  return data(api.post("/analyze", form));
};

// Insights
export const getMetrics = () => data(api.get("/metrics"));

// A job seeker's resumes
const resumeForm = (file) => {
  const form = new FormData();
  form.append("resume", file);
  return form;
};
export const getAllResumes = () => data(api.get("/resumes"));
export const getResumeById = (id) => data(api.get(`/resumes/${id}`));
export const createResume = (file) => data(api.post("/resumes", resumeForm(file)));
export const replaceResumeFile = (id, file) => data(api.put(`/resumes/${id}/file`, resumeForm(file)));
export const renameResume = (id, name) => data(api.patch(`/resumes/${id}`, { name }));
export const deleteResume = (id) => data(api.delete(`/resumes/${id}`));

// The jobs those resumes are checked against
export const getAllJobs = async () => visible(await data(api.get("/jobs")));
export const getJobById = (id) => data(api.get(`/jobs/${id}`));
export const createJob = (job) => data(api.post("/jobs", job));
export const updateJob = (id, changes) => data(api.patch(`/jobs/${id}`, changes));
export const deleteJob = (id) => data(api.delete(`/jobs/${id}`));

/** Scores one resume against a job and returns the job. `options` holds the API key and strictness. */
export const checkJob = (id, resumeId, options) =>
  data(api.post(`/jobs/${id}/check`, { resume_id: resumeId, ...options }));

/** The message the server sent, or a general one when it could not be reached. */
export const errorMessage = (error) =>
  error.response?.data?.error ?? "The server could not be reached. Try again in a minute.";

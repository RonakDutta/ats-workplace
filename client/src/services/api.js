import axios from "axios";
import { clearSession, getToken } from "../lib/session";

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
  (response) => response,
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

// Auth
export const loginUser = (email, password) =>
  data(api.post("/auth/login", { email, password }));

export const signupUser = (name, email, password, accountType) =>
  data(api.post("/auth/signup", { name, email, password, account_type: accountType }));

export const changeAccountType = (accountType) =>
  data(api.patch("/account", { account_type: accountType }));

// Roles
export const getAllRoles = () => data(api.get("/roles"));
export const getRoleById = (id) => data(api.get(`/roles/${id}`));
export const createRole = (role) => data(api.post("/roles", role));
export const updateRole = (id, role) => data(api.put(`/roles/${id}`, role));
export const deleteRole = (id) => data(api.delete(`/roles/${id}`));

// Candidates
export const getAllCandidates = () => data(api.get("/candidates"));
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

// A job seeker's own resume, and the jobs it was checked against
export const getResume = () => data(api.get("/resume"));
export const deleteResume = () => data(api.delete("/resume"));
export const uploadResume = (file) => {
  const form = new FormData();
  form.append("resume", file);
  return data(api.put("/resume", form));
};

export const getAllJobs = () => data(api.get("/jobs"));
export const getJobById = (id) => data(api.get(`/jobs/${id}`));
export const createJob = (job, options) => data(api.post("/jobs", { ...job, ...options }));
export const updateJob = (id, job, options) => data(api.put(`/jobs/${id}`, { ...job, ...options }));
export const recheckJob = (id, options) => data(api.post(`/jobs/${id}/recheck`, options));
export const deleteJob = (id) => data(api.delete(`/jobs/${id}`));

/** The message the server sent, or a general one when it could not be reached. */
export const errorMessage = (error) =>
  error.response?.data?.error ?? "The server could not be reached. Try again in a minute.";

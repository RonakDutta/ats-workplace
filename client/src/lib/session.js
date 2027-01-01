import { clearCache } from "./cache";

export const TOKEN_KEY = "ats_token";
export const USER_KEY = "ats_user";

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setSession(token, user) {
  clearCache();
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

/** "seeker" or "recruiter". Sessions from before there was a choice are recruiters. */
export function getAccountType() {
  return getUser()?.account_type ?? "recruiter";
}

export function clearSession() {
  clearCache();
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function firstName() {
  return getUser()?.name?.trim().split(/\s+/)[0] ?? "";
}

export function initials(name) {
  if (!name) return "U";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

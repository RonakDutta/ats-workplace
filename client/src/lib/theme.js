import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "ats_theme";
const THEMES = ["light", "system", "dark"];

function readTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return THEMES.includes(stored) ? stored : "system";
  } catch {
    return "system";
  }
}

function prefersDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function applyTheme(theme) {
  const dark = theme === "dark" || (theme === "system" && prefersDark());
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

// The theme shows in the top bar and in settings at once, so both read it from here.
const listeners = new Set();
const tell = () => listeners.forEach((listener) => listener());

function subscribe(listener) {
  listeners.add(listener);
  // Follow the system while that is the choice.
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onChange = () => {
    applyTheme(current);
    listener();
  };
  media.addEventListener("change", onChange);
  return () => {
    listeners.delete(listener);
    media.removeEventListener("change", onChange);
  };
}

let current = readTheme();
const isDark = () => current === "dark" || (current === "system" && prefersDark());

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, () => current);
  const dark = useSyncExternalStore(subscribe, isDark);

  const setTheme = useCallback((next) => {
    current = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be unavailable in private browsing; the theme still applies
      // for the current session.
    }
    applyTheme(next);
    tell();
  }, []);

  return { theme, dark, setTheme };
}

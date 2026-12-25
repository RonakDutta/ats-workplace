import { useState } from "react";

/** State that is remembered in this browser, for small choices such as list or board. */
export default function useStored(key, fallback) {
  const [value, setValue] = useState(() => {
    try {
      return localStorage.getItem(key) ?? fallback;
    } catch {
      return fallback;
    }
  });

  const store = (next) => {
    setValue(next);
    try {
      localStorage.setItem(key, next);
    } catch {
      // Storage can be unavailable in private browsing.
    }
  };
  return [value, store];
}

import { REFRESH, listen } from "./events";

// The last answer of every loader, so going back to a page shows it at once
// while it loads again. Gone on reload, on sign out and after every delete.
const answers = new Map();

export const readCache = (load, arg) => answers.get(load)?.get(arg) ?? null;

export function writeCache(load, arg, data) {
  if (!answers.has(load)) answers.set(load, new Map());
  answers.get(load).set(arg, data);
}

export const clearCache = () => answers.clear();

listen(REFRESH, clearCache);

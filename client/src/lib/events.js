/** Something was saved on the server. The sidebar listens, to keep its lists current. */
export const SAVED = "ats:saved";
/** Pages should load their data again, for example after a delete was undone. */
export const REFRESH = "ats:refresh";

export const announce = (name) => window.dispatchEvent(new Event(name));

/** Calls back on an event until the returned function is called. */
export function listen(name, callback) {
  window.addEventListener(name, callback);
  return () => window.removeEventListener(name, callback);
}

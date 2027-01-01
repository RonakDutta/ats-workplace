import { useCallback, useEffect, useRef, useState } from "react";
import { readCache, writeCache } from "../lib/cache";
import { REFRESH, listen } from "../lib/events";

/**
 * Loads data for a page: `const { data, failed, setData, retry } = useLoad(getRole, roleId)`.
 * `data` is null until it arrives. A page that was open before starts with what
 * it showed last and is brought up to date behind the scenes, and so is every
 * page on a REFRESH event.
 */
export default function useLoad(load, arg) {
  const [result, setResult] = useState(() => ({ arg, data: readCache(load, arg), failed: false }));
  const [attempt, setAttempt] = useState(0);
  const edits = useRef(0);

  // Another argument is another page, so nothing of the last one may stay.
  if (result.arg !== arg) setResult({ arg, data: readCache(load, arg), failed: false });

  useEffect(() => {
    let cancelled = false;
    const editsBefore = edits.current;
    load(arg).then(
      (data) => {
        // Something changed on the page while this was on its way, so it is already out of date.
        if (cancelled || edits.current !== editsBefore) return;
        writeCache(load, arg, data);
        setResult({ arg, data, failed: false });
      },
      () => !cancelled && setResult((current) => ({ ...current, failed: true })),
    );
    return () => {
      cancelled = true;
    };
  }, [load, arg, attempt]);

  useEffect(() => listen(REFRESH, () => setAttempt((count) => count + 1)), []);

  const setData = useCallback(
    (update) => {
      edits.current += 1;
      setResult((current) => {
        const data = update(current.data);
        writeCache(load, arg, data);
        return { ...current, data };
      });
    },
    [load, arg],
  );

  return {
    data: result.data,
    failed: result.failed && result.data === null,
    setData,
    retry: () => {
      setResult({ arg, data: null, failed: false });
      setAttempt((count) => count + 1);
    },
  };
}

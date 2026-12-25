import { useCallback, useEffect, useState } from "react";
import { REFRESH, listen } from "../lib/events";

const NOT_LOADED = {};

/**
 * Loads data for a page: `const { data, failed, setData, retry } = useLoad(getRole, roleId)`.
 * `data` is null until it arrives, and again when the argument changes. On a
 * REFRESH event it is loaded again while the old data stays on screen.
 */
export default function useLoad(load, arg) {
  const [result, setResult] = useState({ arg: NOT_LOADED, data: null, failed: false });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    load(arg).then(
      (data) => !cancelled && setResult({ arg, data, failed: false }),
      () => !cancelled && setResult({ arg, data: null, failed: true }),
    );
    return () => {
      cancelled = true;
    };
  }, [load, arg, attempt]);

  useEffect(() => listen(REFRESH, () => setAttempt((count) => count + 1)), []);

  const setData = useCallback((update) => {
    setResult((current) => ({ ...current, data: update(current.data) }));
  }, []);

  const current = result.arg === arg;
  return {
    data: current ? result.data : null,
    failed: current && result.failed,
    setData,
    retry: () => {
      setResult({ arg: NOT_LOADED, data: null, failed: false });
      setAttempt((count) => count + 1);
    },
  };
}

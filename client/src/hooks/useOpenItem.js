import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";

/** The id of what is open in the side panel. It lives in the address, so a reload keeps it open. */
export default function useOpenItem(name) {
  const [params, setParams] = useSearchParams();

  const open = useCallback(
    (id) =>
      setParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (id) next.set(name, id);
          else next.delete(name);
          return next;
        },
        { replace: true },
      ),
    [name, setParams],
  );
  const close = useCallback(() => open(null), [open]);

  return { openId: params.get(name), open, close };
}

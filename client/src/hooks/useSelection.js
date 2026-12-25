import { useState } from "react";

/** Which rows are ticked. Rows that are no longer in `items` do not count. */
export default function useSelection(items) {
  const [ids, setIds] = useState([]);
  const selected = items.filter(({ id }) => ids.includes(id));
  return {
    ids,
    selected,
    set: setIds,
    clear: () => setIds([]),
    toggle: (id) => setIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id])),
  };
}

import toast from "react-hot-toast";
import { displayName } from "../../lib/candidates";
import { plural } from "../../lib/format";
import { deleteWithUndo } from "../../lib/undo";
import { deleteCandidate, errorMessage, updateCandidate } from "../../services/api";

const deleteAll = (ids) => Promise.all(ids.map(deleteCandidate));

/**
 * What can be done with candidates in a list. The screen changes at once and
 * goes back if saving fails. `setList` updates the page's own list.
 */
export default function useCandidateActions(setList) {
  const patch = (id, changes) =>
    setList((list) => list.map((item) => (item.id === id ? { ...item, ...changes } : item)));

  const setStatus = async (candidates, status) => {
    candidates.forEach(({ id }) => patch(id, { status }));
    const results = await Promise.allSettled(candidates.map(({ id }) => updateCandidate(id, { status })));

    const failed = results.map(({ reason }, index) => reason && { reason, candidate: candidates[index] }).filter(Boolean);
    failed.forEach(({ candidate }) => patch(candidate.id, { status: candidate.status }));
    if (failed.length > 0) toast.error(errorMessage(failed[0].reason));
  };

  /** Saves notes and says whether that worked. */
  const setNotes = async (id, notes) => {
    try {
      await updateCandidate(id, { notes });
      patch(id, { notes });
      return true;
    } catch {
      return false;
    }
  };

  const remove = (candidates) => {
    const ids = candidates.map(({ id }) => id);
    setList((list) => list.filter(({ id }) => !ids.includes(id)));
    deleteWithUndo({
      ids,
      message: `${ids.length === 1 ? displayName(candidates[0]) : plural(ids.length, "candidate")} deleted`,
      commit: () => deleteAll(ids),
    });
  };

  return { setStatus, setNotes, remove };
}

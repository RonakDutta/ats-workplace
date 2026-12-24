import toast from "react-hot-toast";
import { errorMessage, updateCandidate } from "../../services/api";

/**
 * Saves a decision. The screen changes at once and goes back if saving fails.
 * `replace` puts a changed candidate into the page's own list.
 */
export default function useStatusChange(replace) {
  return async (candidate, status) => {
    replace({ ...candidate, status });
    try {
      await updateCandidate(candidate.id, { status });
    } catch (error) {
      replace(candidate);
      toast.error(errorMessage(error));
    }
  };
}

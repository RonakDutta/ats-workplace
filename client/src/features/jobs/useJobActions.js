import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useConfirm } from "../../components/ui/confirm-context";
import { REFRESH, announce } from "../../lib/events";
import { deleteWithUndo } from "../../lib/undo";
import { deleteJob, errorMessage, updateJob } from "../../services/api";

/** Rename and delete, for a scored job from any page. */
export default function useJobActions() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const confirm = useConfirm();

  const rename = async (job) => {
    const title = await confirm({
      title: "Rename",
      input: { label: "Job title and company", value: job.title },
      confirmLabel: "Rename",
    });
    if (!title || title === job.title) return;
    try {
      await updateJob(job.id, { title });
      announce(REFRESH);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const remove = (job) => {
    deleteWithUndo({ ids: [job.id], message: `${job.title} deleted`, commit: () => deleteJob(job.id) });
    if (pathname === `/scores/${job.id}`) navigate("/scores");
    else announce(REFRESH);
  };

  return { rename, remove };
}

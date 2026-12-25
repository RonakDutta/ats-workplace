import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useConfirm } from "../../components/ui/confirm-context";
import { REFRESH, announce } from "../../lib/events";
import { deleteWithUndo } from "../../lib/undo";
import { deleteJob, errorMessage, updateJob } from "../../services/api";

/** Rename, stage and delete, for a job from any list. */
export default function useJobActions() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const confirm = useConfirm();

  /** Saves a change and says whether that worked. The page shows it first and loads again if it did not. */
  const save = async (job, changes) => {
    try {
      await updateJob(job.id, changes);
      return true;
    } catch (error) {
      toast.error(errorMessage(error));
      announce(REFRESH);
      return false;
    }
  };

  const rename = async (job) => {
    const title = await confirm({
      title: "Rename job",
      input: { label: "Job title and company", value: job.title },
      confirmLabel: "Rename",
    });
    if (title && title !== job.title && (await save(job, { title }))) announce(REFRESH);
  };

  const remove = (job) => {
    deleteWithUndo({ ids: [job.id], message: `${job.title} deleted`, commit: () => deleteJob(job.id) });
    if (pathname === `/job/${job.id}`) navigate("/");
    announce(REFRESH);
  };

  return { save, rename, remove };
}

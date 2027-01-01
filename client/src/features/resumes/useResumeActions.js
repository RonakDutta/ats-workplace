import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useConfirm } from "../../components/ui/confirm-context";
import { clearCache } from "../../lib/cache";
import { REFRESH, announce } from "../../lib/events";
import { pickPdf } from "../../lib/pdf";
import { deleteResume, errorMessage, renameResume, replaceResumeFile } from "../../services/api";

/** Rename, replace and delete. Pages load again afterwards, because scores depend on it. */
export default function useResumeActions() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const confirm = useConfirm();
  const [replacing, setReplacing] = useState(false);

  const attempt = async (action) => {
    try {
      await action();
      announce(REFRESH);
      return true;
    } catch (error) {
      toast.error(errorMessage(error), { duration: 7000 });
      return false;
    }
  };

  const rename = async (resume) => {
    const name = await confirm({
      title: "Rename resume",
      input: { label: "Name", value: resume.name, maxLength: 80 },
      confirmLabel: "Rename",
    });
    if (name && name !== resume.name) await attempt(() => renameResume(resume.id, name));
  };

  /** Asks for a newer PDF. Says whether one was saved. */
  const replace = async (resumeId) => {
    const file = await pickPdf({ onRefused: () => toast.error("Choose a PDF, up to 10 MB.") });
    if (!file) return false;
    setReplacing(true);
    const saved = await attempt(() => replaceResumeFile(resumeId, file));
    setReplacing(false);
    return saved;
  };

  const remove = async (resume) => {
    const ok = await confirm({
      title: `Delete ${resume.name}?`,
      description: "The resume and its scores are deleted for good. Your jobs stay.",
      confirmLabel: "Delete resume",
      destructive: true,
    });
    if (!ok) return;
    try {
      await deleteResume(resume.id);
    } catch (error) {
      toast.error(errorMessage(error));
      return;
    }
    // Its own page cannot load again, so that one is left instead.
    clearCache();
    if (pathname === `/resumes/${resume.id}`) navigate("/resumes");
    else announce(REFRESH);
  };

  return { rename, replace, remove, replacing };
}

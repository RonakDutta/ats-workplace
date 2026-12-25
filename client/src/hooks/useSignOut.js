import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useConfirm } from "../components/ui/confirm-context";
import { clearSession } from "../lib/session";
import { finishDeletes } from "../lib/undo";

export default function useSignOut() {
  const navigate = useNavigate();
  const confirm = useConfirm();

  return async () => {
    const ok = await confirm({
      title: "Sign out of ATS Workplace?",
      description: "Your saved key and preferences stay in this browser.",
      confirmLabel: "Sign out",
    });
    if (!ok) return;
    await finishDeletes();
    clearSession();
    navigate("/auth");
    toast.success("Signed out");
  };
}
